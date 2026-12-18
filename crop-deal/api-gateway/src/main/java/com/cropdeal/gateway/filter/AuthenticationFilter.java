package com.cropdeal.gateway.filter;

import com.cropdeal.gateway.util.JwtUtil;
import io.jsonwebtoken.Claims;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.List;

@Component
public class AuthenticationFilter implements GlobalFilter, Ordered {

    private static final Logger log = LoggerFactory.getLogger(AuthenticationFilter.class);

    @Autowired
    private JwtUtil jwtUtil;

    private static final List<String> OPEN_API_ENDPOINTS = List.of(
            "/api/users/login",
            "/api/users/register",
            "/v3/api-docs",
            "/swagger-ui",
            "/swagger-ui.html",
            "/actuator"
    );

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();
        String method = request.getMethod() != null ? request.getMethod().name() : "";

        // 1. Allow public endpoints without token
        if (isPublicEndpoint(path)) {
            return chain.filter(exchange);
        }

        // 1b. Allow CORS preflight OPTIONS requests without token
        if ("OPTIONS".equalsIgnoreCase(method)) {
            return chain.filter(exchange);
        }

        // 2. Validate presence of Authorization header
        String authHeader = request.getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (authHeader == null || authHeader.isBlank()) {
            log.warn("Blocked request to {} [{}]: Missing Authorization header", path, method);
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Missing Authorization header");
        }

        if (!authHeader.startsWith("Bearer ")) {
            log.warn("Blocked request to {} [{}]: Invalid Authorization header format", path, method);
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Invalid Authorization header format. Expected 'Bearer <token>'");
        }

        String token = authHeader.substring(7);

        // 3. Validate Token
        if (!jwtUtil.validateToken(token)) {
            log.warn("Blocked request to {} [{}]: Invalid or expired JWT token", path, method);
            return onError(exchange, HttpStatus.UNAUTHORIZED, "Invalid JWT token");
        }

        // 4. Extract Claims
        Claims claims = jwtUtil.getClaims(token);
        String role = claims.get("role", String.class);
        Long userId = jwtUtil.extractUserId(claims);
        String email = claims.getSubject();

        log.debug("Authenticated request {} [{}] for user: id={}, email={}, role={}", path, method, userId, email, role);

        // 6. Enrich request with headers so downstream services don't need to parse tokens
        ServerHttpRequest modifiedRequest = exchange.getRequest().mutate()
                .header("X-User-Id", userId != null ? String.valueOf(userId) : "")
                .header("X-User-Role", role != null ? role : "")
                .header("X-User-Email", email != null ? email : "")
                .build();

        return chain.filter(exchange.mutate().request(modifiedRequest).build());
    }

    private boolean isPublicEndpoint(String path) {
        if (path == null || path.isEmpty() || "/".equals(path)) {
            return true;
        }
        for (String openEndpoint : OPEN_API_ENDPOINTS) {
            if (path.startsWith(openEndpoint)) {
                return true;
            }
        }
        // Payment gateway webhook/redirect callback
        if (path.contains("/callback") || path.contains("/verify")) {
            return true;
        }
        return false;
    }


    private Mono<Void> onError(ServerWebExchange exchange, HttpStatus status, String message) {
        ServerHttpResponse response = exchange.getResponse();
        response.setStatusCode(status);
        response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        String body = String.format("{\"status\":%d,\"message\":\"%s\"}", status.value(), message);
        DataBuffer buffer = response.bufferFactory().wrap(body.getBytes(StandardCharsets.UTF_8));
        return response.writeWith(Mono.just(buffer));
    }

    @Override
    public int getOrder() {
        return -100;
    }
}
