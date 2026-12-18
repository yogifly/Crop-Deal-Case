package com.cropdeal.reporting.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

import java.util.Map;

@FeignClient(name = "crop-service")
public interface CropFeignClient {

    @GetMapping("/api/crops/{cropId}")
    Map<String, Object> getCropById(@PathVariable("cropId") Long cropId);
}
