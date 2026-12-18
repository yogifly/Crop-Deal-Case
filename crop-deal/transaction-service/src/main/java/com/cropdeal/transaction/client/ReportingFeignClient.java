package com.cropdeal.transaction.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

import java.util.Map;

@FeignClient(name = "reporting-service")
public interface ReportingFeignClient {

    @PostMapping("/api/invoices")
    Map<String, Object> generateInvoice(@RequestBody Map<String, Object> request);

    @PostMapping("/api/receipts")
    Map<String, Object> generateReceipt(@RequestBody Map<String, Object> request);
}
