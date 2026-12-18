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
public class CropServiceClient {

    private final CropFeignClient cropFeignClient;

    @CircuitBreaker(name = "cropService", fallbackMethod = "updateCropStatusFallback")
    @Retry(name = "cropService")
    public boolean updateCropStatus(Long cropId, String status) {
        if (cropId == null) {
            log.error("Cannot update crop status: cropId is null");
            return false;
        }
        cropFeignClient.updateCropStatus(cropId, status);
        log.info("Successfully updated crop {} status to {}", cropId, status);
        return true;
    }

    @SuppressWarnings("unused")
    private boolean updateCropStatusFallback(Long cropId, String status, Throwable t) {
        log.error("CircuitBreaker/Retry fallback: failed to update crop status for cropId {} to {}. Cause: {}",
                cropId, status, t.getMessage());
        return false;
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
        log.warn("CircuitBreaker/Retry fallback: could not retrieve crop details for cropId {}. Cause: {}",
                cropId, t.getMessage());
        return null;
    }
}
