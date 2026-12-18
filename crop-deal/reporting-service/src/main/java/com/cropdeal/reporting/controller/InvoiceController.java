package com.cropdeal.reporting.controller;

import com.cropdeal.reporting.dto.InvoiceRequest;
import com.cropdeal.reporting.entity.Invoice;
import com.cropdeal.reporting.service.InvoiceService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping({"/api/invoices"})
@Tag(name = "Invoice Management")
public class InvoiceController {

    private final InvoiceService invoiceService;

    public InvoiceController(InvoiceService invoiceService) {
        this.invoiceService = invoiceService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN')")
    @Operation(summary = "Generate a new purchase invoice using Transaction ID (Admin only)")
    public Invoice createInvoice(@Valid @RequestBody InvoiceRequest request) {
        return invoiceService.createInvoice(request);
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    @Operation(summary = "View purchase invoice by Transaction ID (Dealer/Admin)")
    public Invoice getInvoiceByTransactionId(
            @Parameter(description = "Transaction ID (txnid)") @PathVariable("id") Long transactionId) {
        return invoiceService.getInvoiceByTransactionId(transactionId);
    }

    @GetMapping("/dealer")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    @Operation(summary = "Get all invoices for logged-in dealer (Dealer only)")
    public List<Invoice> getInvoicesByDealer(
            @Parameter(hidden = true) @RequestHeader(value = "X-User-Id", required = false) Long dealerId) {
        if (dealerId == null) {
            throw new IllegalArgumentException("Dealer ID is required in X-User-Id header");
        }
        return invoiceService.getInvoicesByDealer(dealerId);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all invoices (Admin only)")
    public List<Invoice> getAllInvoices() {
        return invoiceService.getAllInvoices();
    }
}
