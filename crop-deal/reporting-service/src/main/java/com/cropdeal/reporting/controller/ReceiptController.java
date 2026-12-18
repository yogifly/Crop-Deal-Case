package com.cropdeal.reporting.controller;

import com.cropdeal.reporting.dto.ReceiptRequest;
import com.cropdeal.reporting.entity.Receipt;
import com.cropdeal.reporting.service.ReceiptService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/receipts"})
@Tag(name = "Receipt Management")
public class ReceiptController {

    private final ReceiptService receiptService;

    public ReceiptController(ReceiptService receiptService) {
        this.receiptService = receiptService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Generate a new sale receipt using Transaction ID (Admin only)")
    public Receipt createReceipt(@Valid @RequestBody ReceiptRequest request) {
        return receiptService.createReceipt(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "View sale receipt by Transaction ID (Farmer/Admin)")
    public Receipt getReceiptByTransactionId(
            @Parameter(description = "Transaction ID") @PathVariable("id") Long transactionId) {
        return receiptService.getReceiptByTransactionId(transactionId);
    }

    @GetMapping("/farmer")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "Get all receipts for logged-in farmer (Farmer only)")
    public List<Receipt> getReceiptsByFarmer(
            @Parameter(hidden = true) @RequestHeader(value = "X-User-Id", required = false) Long farmerId) {
        if (farmerId == null) {
            throw new IllegalArgumentException("Farmer ID is required in X-User-Id header");
        }
        return receiptService.getReceiptsByFarmer(farmerId);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all receipts (Admin only)")
    public List<Receipt> getAllReceipts() {
        return receiptService.getAllReceipts();
    }
}
