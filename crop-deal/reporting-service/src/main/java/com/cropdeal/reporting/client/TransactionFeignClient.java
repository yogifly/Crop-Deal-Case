package com.cropdeal.reporting.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.Map;

@FeignClient(name = "transaction-service")
public interface TransactionFeignClient {

    @GetMapping("/api/transactions/{transactionId}")
    Map<String, Object> getTransactionById(@PathVariable("transactionId") Long transactionId);
}
