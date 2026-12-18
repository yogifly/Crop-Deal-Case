package com.cropdeal.gateway.filter;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * In-memory Token Bucket rate limiter GlobalFilter for Spring Cloud Gateway.
 * Protects public and authenticated endpoints against traffic floods and brute-force attacks
 * while allowing short bursts of parallel requests from legitimate UI clients.
 */
@Component
public class TokenBucketRateLimitFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(TokenBucketRateLimitFilter.class);
    private static final int MAX_TRACKED_BUCKETS = 10_000;
    private static final long STALE_BUCKET_NANOS = 10L * 60L * 1_000_000_000L; // 10 minutes

    private final boolean enabled;
    private final int generalCapacity;
    private final double generalRefillRatePerSecond;
    private final int authCapacity;
    private final double authRefillRatePerSecond;

    private final ConcurrentHashMap<String, TokenBucket> buckets = new ConcurrentHashMap<>();

    public TokenBucketRateLimitFilter(
            @Value("${rate-limit.enabled:true}") boolean enabled,
            @Value("${rate-limit.general.capacity:30}") int generalCapacity,
            @Value("${rate-limit.general.refill-tokens-per-second:5.0}") double generalRefillRatePerSecond,
            @Value("${rate-limit.auth.capacity:10}") int authCapacity,
            @Value("${rate-limit.auth.refill-tokens-per-second:0.2}") double authRefillRatePerSecond) {
        this.enabled = enabled;
        this.generalCapacity = generalCapacity;
        this.generalRefillRatePerSecond = generalRefillRatePerSecond;
        this.authCapacity = authCapacity;
        this.authRefillRatePerSecond = authRefillRatePerSecond;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        if (!enabled) {
            return chain.filter(exchange);
        }

        ServerHttpRequest request = exchange.getRequest();
        String method = request.getMethod() != null ? request.getMethod().name() : "";
        String path = request.getURI().getPath();

        // Allow CORS preflight and actuator health checks without consuming tokens
        if ("OPTIONS".equalsIgnoreCase(method) || (path != null && path.startsWith("/actuator/health"))) {
            return chain.filter(exchange);
        }

        boolean isAuthEndpoint = isAuthPath(path);
        int capacity = isAuthEndpoint ? authCapacity : generalCapacity;
        double refillRate = isAuthEndpoint ? authRefillRatePerSecond : generalRefillRatePerSecond;
        String tier = isAuthEndpoint ? "AUTH" : "GENERAL";

        String clientIp = resolveClientIp(request);
        String bucketKey = clientIp + ":" + tier;

        evictStaleBucketsIfNeeded();
        TokenBucket bucket = buckets.computeIfAbsent(bucketKey, k -> new TokenBucket(capacity, refillRate));
        ConsumptionResult result = bucket.tryConsume();

        ServerHttpResponse response = exchange.getResponse();
        response.getHeaders().set("X-RateLimit-Limit", String.valueOf(capacity));
        response.getHeaders().set("X-RateLimit-Remaining", String.valueOf(result.remainingTokens()));

        if (!result.allowed()) {
            log.warn("Rate limit exceeded for IP={} on path={} [{}]. Retry after {}s",
                    clientIp, path, tier, result.retryAfterSeconds());
            return tooManyRequests(response, result.retryAfterSeconds());
        }

        return chain.filter(exchange);
    }

    private boolean isAuthPath(String path) {
        if (path == null) {
            return false;
        }
        return path.startsWith("/api/users/login") || path.startsWith("/api/users/register");
    }

    private String resolveClientIp(ServerHttpRequest request) {
        String forwardedFor = request.getHeaders().getFirst("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }
        InetSocketAddress remoteAddress = request.getRemoteAddress();
        if (remoteAddress != null && remoteAddress.getAddress() != null) {
            return remoteAddress.getAddress().getHostAddress();
        }
        return "unknown";
    }

    private void evictStaleBucketsIfNeeded() {
        if (buckets.size() <= MAX_TRACKED_BUCKETS) {
            return;
        }
        long now = System.nanoTime();
        for (Map.Entry<String, TokenBucket> entry : buckets.entrySet()) {
            if (now - entry.getValue().getLastAccessNanos() > STALE_BUCKET_NANOS) {
                buckets.remove(entry.getKey(), entry.getValue());
            }
        }
    }

    private Mono<Void> tooManyRequests(ServerHttpResponse response, long retryAfterSeconds) {
        response.setStatusCode(HttpStatus.TOO_MANY_REQUESTS);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        response.getHeaders().set("Retry-After", String.valueOf(retryAfterSeconds));

        String body = String.format(
                "{\"status\":429,\"error\":\"Too Many Requests\",\"message\":\"Rate limit exceeded. Please try again in %d second(s).\"}",
                retryAfterSeconds
        );
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        // Run before AuthenticationFilter (-100) so floods are rejected before JWT parsing
        return -200;
    }

    private record ConsumptionResult(boolean allowed, long remainingTokens, long retryAfterSeconds) {}

    private static final class TokenBucket {
        private final int capacity;
        private final double refillRatePerSecond;
        private double tokens;
        private long lastRefillNanos;
        private volatile long lastAccessNanos;

        private TokenBucket(int capacity, double refillRatePerSecond) {
            this.capacity = capacity;
            this.refillRatePerSecond = refillRatePerSecond;
            this.tokens = capacity;
            long now = System.nanoTime();
            this.lastRefillNanos = now;
            this.lastAccessNanos = now;
        }

        private synchronized ConsumptionResult tryConsume() {
            long now = System.nanoTime();
            this.lastAccessNanos = now;

            double elapsedSeconds = Math.max(0L, now - lastRefillNanos) / 1_000_000_000.0;
            if (elapsedSeconds > 0 && refillRatePerSecond > 0) {
                tokens = Math.min(capacity, tokens + elapsedSeconds * refillRatePerSecond);
                lastRefillNanos = now;
            }

            if (tokens >= 1.0) {
                tokens -= 1.0;
                return new ConsumptionResult(true, (long) Math.floor(tokens), 0L);
            }

            long retryAfter = refillRatePerSecond > 0
                    ? Math.max(1L, (long) Math.ceil((1.0 - tokens) / refillRatePerSecond))
                    : 60L;
            return new ConsumptionResult(false, 0L, retryAfter);
        }

        private long getLastAccessNanos() {
            return lastAccessNanos;
        }
    }
}
