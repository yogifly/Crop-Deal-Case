package com.cropdeal.transaction.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class UserServiceClient {

    private final UserFeignClient userFeignClient;

    @CircuitBreaker(name = "userService", fallbackMethod = "hasBankDetailsFallback")
    @Retry(name = "userService")
    public boolean hasBankDetails(Long userId) {
        if (userId == null) {
            return false;
        }
        Map<String, Object> user = userFeignClient.getUserById(userId);
        if (user != null) {
            Object bankAccountNo = user.get("bankAccountNo");
            return bankAccountNo != null && !bankAccountNo.toString().trim().isEmpty();
        }
        return false;
    }

    @SuppressWarnings("unused")
    private boolean hasBankDetailsFallback(Long userId, Throwable t) {
        log.warn("CircuitBreaker/Retry fallback: could not check bank details for userId {}. Cause: {}",
                userId, t.getMessage());
        return false;
    }
}
