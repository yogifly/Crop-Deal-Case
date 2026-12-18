package com.cropdeal.gateway.filter;

import org.junit.jupiter.api.Test;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.mock.http.server.reactive.MockServerHttpRequest;
import org.springframework.mock.web.server.MockServerWebExchange;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.net.InetSocketAddress;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

class TokenBucketRateLimitFilterTest {

    @Test
    void allowsBurstUpToCapacityAndRejectsExcessWith429() {
        TokenBucketRateLimitFilter filter = new TokenBucketRateLimitFilter(true, 3, 0.0, 2, 0.0);
        GatewayFilterChain chain = mock(GatewayFilterChain.class);
        when(chain.filter(any(ServerWebExchange.class))).thenReturn(Mono.empty());

        for (int i = 0; i < 3; i++) {
            MockServerWebExchange exchange = createExchange("/api/crops", "10.0.0.1", HttpMethod.GET);
            filter.filter(exchange, chain).block();
            assertNull(exchange.getResponse().getStatusCode());
            assertEquals("3", exchange.getResponse().getHeaders().getFirst("X-RateLimit-Limit"));
            assertEquals(String.valueOf(2 - i), exchange.getResponse().getHeaders().getFirst("X-RateLimit-Remaining"));
        }

        // 4th request exceeds capacity of 3 -> 429 Too Many Requests
        MockServerWebExchange blocked = createExchange("/api/crops", "10.0.0.1", HttpMethod.GET);
        filter.filter(blocked, chain).block();
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blocked.getResponse().getStatusCode());
        assertEquals("0", blocked.getResponse().getHeaders().getFirst("X-RateLimit-Remaining"));
        assertNotNull(blocked.getResponse().getHeaders().getFirst("Retry-After"));
        verify(chain, times(3)).filter(any(ServerWebExchange.class));
    }

    @Test
    void separatesBucketsByClientIpAndAuthTier() {
        TokenBucketRateLimitFilter filter = new TokenBucketRateLimitFilter(true, 5, 0.0, 2, 0.0);
        GatewayFilterChain chain = mock(GatewayFilterChain.class);
        when(chain.filter(any(ServerWebExchange.class))).thenReturn(Mono.empty());

        // Exhaust auth bucket (capacity 2) for 10.0.0.1
        for (int i = 0; i < 2; i++) {
            MockServerWebExchange authReq = createExchange("/api/users/login", "10.0.0.1", HttpMethod.POST);
            filter.filter(authReq, chain).block();
            assertNull(authReq.getResponse().getStatusCode());
        }

        // 3rd auth attempt from same IP is blocked
        MockServerWebExchange blockedAuth = createExchange("/api/users/login", "10.0.0.1", HttpMethod.POST);
        filter.filter(blockedAuth, chain).block();
        assertEquals(HttpStatus.TOO_MANY_REQUESTS, blockedAuth.getResponse().getStatusCode());

        // General endpoint for same IP still has its own bucket
        MockServerWebExchange generalReq = createExchange("/api/crops", "10.0.0.1", HttpMethod.GET);
        filter.filter(generalReq, chain).block();
        assertNull(generalReq.getResponse().getStatusCode());

        // Different IP still has its own auth bucket
        MockServerWebExchange otherIpAuth = createExchange("/api/users/login", "10.0.0.2", HttpMethod.POST);
        filter.filter(otherIpAuth, chain).block();
        assertNull(otherIpAuth.getResponse().getStatusCode());
    }

    @Test
    void skipsOptionsAndHealthChecks() {
        TokenBucketRateLimitFilter filter = new TokenBucketRateLimitFilter(true, 1, 0.0, 1, 0.0);
        GatewayFilterChain chain = mock(GatewayFilterChain.class);
        when(chain.filter(any(ServerWebExchange.class))).thenReturn(Mono.empty());

        MockServerWebExchange optionsReq = createExchange("/api/crops", "10.0.0.1", HttpMethod.OPTIONS);
        filter.filter(optionsReq, chain).block();

        MockServerWebExchange healthReq = createExchange("/actuator/health", "10.0.0.1", HttpMethod.GET);
        filter.filter(healthReq, chain).block();

        MockServerWebExchange normalReq = createExchange("/api/crops", "10.0.0.1", HttpMethod.GET);
        filter.filter(normalReq, chain).block();

        verify(chain, times(3)).filter(any(ServerWebExchange.class));
    }

    @Test
    void refillsTokensOverTime() throws InterruptedException {
        // Refill 10 tokens/sec -> 1 token every 100ms
        TokenBucketRateLimitFilter filter = new TokenBucketRateLimitFilter(true, 1, 10.0, 1, 10.0);
        GatewayFilterChain chain = mock(GatewayFilterChain.class);
        when(chain.filter(any(ServerWebExchange.class))).thenReturn(Mono.empty());

        MockServerWebExchange first = createExchange("/api/crops", "10.0.0.1", HttpMethod.GET);
        filter.filter(first, chain).block();
        assertNull(first.getResponse().getStatusCode());

        Thread.sleep(150);

        MockServerWebExchange afterRefill = createExchange("/api/crops", "10.0.0.1", HttpMethod.GET);
        filter.filter(afterRefill, chain).block();
        assertNull(afterRefill.getResponse().getStatusCode());
        verify(chain, times(2)).filter(any(ServerWebExchange.class));
    }

    private MockServerWebExchange createExchange(String path, String ip, HttpMethod method) {
        MockServerHttpRequest request = MockServerHttpRequest
                .method(method, path)
                .remoteAddress(new InetSocketAddress(ip, 50000))
                .build();
        return MockServerWebExchange.from(request);
    }
}
