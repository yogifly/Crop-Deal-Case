package com.cropdeal.reporting.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class ExternalDataClient {

    private final TransactionFeignClient transactionFeignClient;
    private final UserFeignClient userFeignClient;
    private final CropFeignClient cropFeignClient;

    @CircuitBreaker(name = "transactionService", fallbackMethod = "getTransactionDetailsFallback")
    @Retry(name = "transactionService")
    public Map<String, Object> getTransactionDetails(Long transactionId) {
        if (transactionId == null) {
            return null;
        }
        return transactionFeignClient.getTransactionById(transactionId);
    }

    @SuppressWarnings("unused")
    private Map<String, Object> getTransactionDetailsFallback(Long transactionId, Throwable t) {
        log.error("CircuitBreaker/Retry fallback: failed to fetch transaction {}. Cause: {}",
                transactionId, t.getMessage());
        return null;
    }

    @CircuitBreaker(name = "userService", fallbackMethod = "getUserDetailsFallback")
    @Retry(name = "userService")
    public Map<String, Object> getUserDetails(Long userId) {
        if (userId == null) {
            return null;
        }
        return userFeignClient.getUserById(userId);
    }

    @SuppressWarnings("unused")
    private Map<String, Object> getUserDetailsFallback(Long userId, Throwable t) {
        log.warn("CircuitBreaker/Retry fallback: failed to fetch user {}. Cause: {}",
                userId, t.getMessage());
        return null;
    }

    @CircuitBreaker(name = "cropService", fallbackMethod = "getCropDetailsFallback")
    @Retry(name = "cropService")
    public Map<String, Object> getCropDetails(Long cropId) {
        if (cropId == null) {
            return null;
        }
        return cropFeignClient.getCropById(cropId);
    }

    @SuppressWarnings("unused")
    private Map<String, Object> getCropDetailsFallback(Long cropId, Throwable t) {
        log.warn("CircuitBreaker/Retry fallback: failed to fetch crop {}. Cause: {}",
                cropId, t.getMessage());
        return null;
    }
}
