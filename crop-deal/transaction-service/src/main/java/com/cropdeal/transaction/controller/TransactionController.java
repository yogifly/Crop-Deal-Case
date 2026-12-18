package com.cropdeal.transaction.controller;

import com.cropdeal.transaction.dto.InitiateTransactionRequest;
import com.cropdeal.transaction.dto.TransactionResponse;
import com.cropdeal.transaction.service.TransactionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/transactions")
@Tag(name = "Transaction Management")
public class TransactionController {

    private final TransactionService transactionService;

    public TransactionController(TransactionService transactionService) {
        this.transactionService = transactionService;
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    @Operation(summary = "Dealer initiates payment for crop purchase (Dealer)")
    public TransactionResponse initiateTransaction(
            @Valid @RequestBody InitiateTransactionRequest request,
            @Parameter(hidden = true) @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        log.info("Incoming transaction initiation: cropId={}, paymentMethod={}, dealerId={}",
                request.getCropId(), request.getPaymentMethod(), userId);
        return transactionService.initiateTransaction(request, userId);
    }

    @RequestMapping(value = "/{transactionId}/callback", method = {RequestMethod.GET, RequestMethod.POST})
    @Operation(summary = "Razorpay payment callback / webhook via GET or POST (Public)")
    @SecurityRequirements
    public TransactionResponse razorpayHostedCallback(
            @PathVariable("transactionId") Long transactionId,
            @RequestParam(value = "razorpay_payment_id", required = false) String razorpayPaymentId,
            @RequestParam(value = "razorpay_payment_link_id", required = false) String paymentLinkId,
            @RequestParam(value = "razorpay_payment_link_status", required = false) String paymentLinkStatus,
            @RequestParam(value = "razorpay_signature", required = false) String razorpaySignature,
            @RequestBody(required = false) Map<String, Object> body) {

        String pId = razorpayPaymentId;
        String plId = paymentLinkId;
        String pStatus = paymentLinkStatus;
        String pSig = razorpaySignature;

        if (body != null) {
            if (pId == null && body.get("razorpay_payment_id") != null) pId = body.get("razorpay_payment_id").toString();
            if (pId == null && body.get("paymentId") != null) pId = body.get("paymentId").toString();
            if (plId == null && body.get("razorpay_payment_link_id") != null) plId = body.get("razorpay_payment_link_id").toString();
            if (plId == null && body.get("razorpay_order_id") != null) plId = body.get("razorpay_order_id").toString();
            if (pStatus == null && body.get("razorpay_payment_link_status") != null) pStatus = body.get("razorpay_payment_link_status").toString();
            if (pStatus == null && body.get("status") != null) pStatus = body.get("status").toString();
            if (pSig == null && body.get("razorpay_signature") != null) pSig = body.get("razorpay_signature").toString();
        }

        log.info("Incoming Razorpay callback: txnId={}, paymentId={}, status={}",
                transactionId, pId, pStatus);
        return transactionService.handleRazorpayCallback(
                transactionId,
                pId,
                plId,
                pStatus,
                pSig
        );
    }

    @GetMapping("/{transactionId}")
    @PreAuthorize("hasAnyRole('DEALER', 'FARMER', 'ADMIN')")
    @Operation(summary = "Get transaction details by ID (Dealer/Farmer/Admin)")
    public TransactionResponse getTransactionById(
            @PathVariable("transactionId") Long transactionId) {
        return transactionService.getTransactionById(transactionId);
    }

    @GetMapping("/dealer")
    @PreAuthorize("hasAnyRole('DEALER', 'ADMIN')")
    @Operation(summary = "Get all transactions for the logged-in dealer (Dealer)")
    public List<TransactionResponse> getTransactionsByDealer(
            @Parameter(hidden = true) @RequestHeader(value = "X-User-Id", required = false) Long dealerId) {
        if (dealerId == null) {
            throw new IllegalArgumentException("Dealer ID is required in X-User-Id header");
        }
        return transactionService.getTransactionsByDealer(dealerId);
    }

    @GetMapping("/farmer")
    @PreAuthorize("hasAnyRole('FARMER', 'ADMIN')")
    @Operation(summary = "Get all transactions for the logged-in farmer (Farmer)")
    public List<TransactionResponse> getTransactionsByFarmer(
            @Parameter(hidden = true) @RequestHeader(value = "X-User-Id", required = false) Long farmerId) {
        if (farmerId == null) {
            throw new IllegalArgumentException("Farmer ID is required in X-User-Id header");
        }
        return transactionService.getTransactionsByFarmer(farmerId);
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "List all transactions (Admin only)")
    public List<TransactionResponse> getAllTransactions() {
        return transactionService.getAllTransactions();
    }
}
