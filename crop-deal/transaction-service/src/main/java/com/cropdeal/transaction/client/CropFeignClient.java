package com.cropdeal.transaction.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.Map;

@FeignClient(name = "crop-service")
public interface CropFeignClient {

    @GetMapping("/api/crops/{cropId}")
    Map<String, Object> getCropById(@PathVariable("cropId") Long cropId);

    @PutMapping("/api/crops/{cropId}/status")
    Map<String, Object> updateCropStatus(@PathVariable("cropId") Long cropId, @RequestParam("status") String status);
}
