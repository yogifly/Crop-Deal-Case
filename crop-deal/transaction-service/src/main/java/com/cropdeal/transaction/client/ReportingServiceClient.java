package com.cropdeal.transaction.client;

import io.github.resilience4j.circuitbreaker.annotation.CircuitBreaker;
import io.github.resilience4j.retry.annotation.Retry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReportingServiceClient {

    private final ReportingFeignClient reportingFeignClient;

    @CircuitBreaker(name = "reportingService", fallbackMethod = "generateInvoiceFallback")
    @Retry(name = "reportingService")
    public void generateInvoice(Long transactionId) {
        doGenerateInvoice(transactionId);
    }

    @CircuitBreaker(name = "reportingService", fallbackMethod = "generateInvoiceDetailedFallback")
    @Retry(name = "reportingService")
    public void generateInvoice(Long transactionId, Long cropId, Long dealerId, BigDecimal amount) {
        doGenerateInvoice(transactionId);
    }

    private void doGenerateInvoice(Long transactionId) {
        if (transactionId == null) {
            return;
        }
        Map<String, Object> body = new HashMap<>();
        body.put("transactionId", transactionId);
        reportingFeignClient.generateInvoice(body);
        log.info("Invoice generated successfully for transaction {}", transactionId);
    }

    @SuppressWarnings("unused")
    private void generateInvoiceFallback(Long transactionId, Throwable t) {
        log.error("CircuitBreaker/Retry fallback: failed to generate invoice for transaction {}. Cause: {}",
                transactionId, t.getMessage());
    }

    @SuppressWarnings("unused")
    private void generateInvoiceDetailedFallback(Long transactionId, Long cropId, Long dealerId, BigDecimal amount, Throwable t) {
        log.error("CircuitBreaker/Retry fallback: failed to generate invoice for transaction {}. Cause: {}",
                transactionId, t.getMessage());
    }

    @CircuitBreaker(name = "reportingService", fallbackMethod = "generateReceiptFallback")
    @Retry(name = "reportingService")
    public void generateReceipt(Long transactionId) {
        doGenerateReceipt(transactionId);
    }

    @CircuitBreaker(name = "reportingService", fallbackMethod = "generateReceiptDetailedFallback")
    @Retry(name = "reportingService")
    public void generateReceipt(Long transactionId, Long cropId, Long farmerId, BigDecimal amount) {
        doGenerateReceipt(transactionId);
    }

    private void doGenerateReceipt(Long transactionId) {
        if (transactionId == null) {
            return;
        }
        Map<String, Object> body = new HashMap<>();
        body.put("transactionId", transactionId);
        reportingFeignClient.generateReceipt(body);
        log.info("Receipt generated successfully for transaction {}", transactionId);
    }

    @SuppressWarnings("unused")
    private void generateReceiptFallback(Long transactionId, Throwable t) {
        log.error("CircuitBreaker/Retry fallback: failed to generate receipt for transaction {}. Cause: {}",
                transactionId, t.getMessage());
    }

    @SuppressWarnings("unused")
    private void generateReceiptDetailedFallback(Long transactionId, Long cropId, Long farmerId, BigDecimal amount, Throwable t) {
        log.error("CircuitBreaker/Retry fallback: failed to generate receipt for transaction {}. Cause: {}",
                transactionId, t.getMessage());
    }
}
