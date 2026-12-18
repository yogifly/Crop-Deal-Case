package com.cropdeal.transaction.service;

import com.cropdeal.transaction.client.CropServiceClient;
import com.cropdeal.transaction.client.ReportingServiceClient;
import com.cropdeal.transaction.client.UserServiceClient;
import com.cropdeal.transaction.dto.InitiateTransactionRequest;
import com.cropdeal.transaction.dto.TransactionCallbackRequest;
import com.cropdeal.transaction.dto.TransactionResponse;
import com.cropdeal.transaction.entity.Transaction;
import com.cropdeal.transaction.entity.TransactionStatus;
import com.cropdeal.transaction.exception.TransactionNotFoundException;
import com.cropdeal.transaction.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final CropServiceClient cropServiceClient;
    private final ReportingServiceClient reportingServiceClient;
    private final UserServiceClient userServiceClient;
    private final RazorpayService razorpayService;

    @Transactional
    public TransactionResponse initiateTransaction(InitiateTransactionRequest request, Long dealerId) {
        if (dealerId == null) {
            throw new IllegalArgumentException("Dealer ID is required from authenticated session");
        }

        // Fetch crop details from Crop Service using cropId
        Map<String, Object> cropDetails = cropServiceClient.getCropDetails(request.getCropId());
        if (cropDetails == null) {
            throw new IllegalArgumentException("Crop not found with id: " + request.getCropId());
        }

        Long farmerId = null;
        Object farmerIdObj = cropDetails.get("farmerId");
        if (farmerIdObj instanceof Number) {
            farmerId = ((Number) farmerIdObj).longValue();
        } else if (farmerIdObj != null) {
            farmerId = Long.parseLong(farmerIdObj.toString());
        }

        BigDecimal amount = null;
        Object priceObj = cropDetails.get("price");
        if (priceObj != null) {
            amount = new BigDecimal(priceObj.toString());
        }

        if (farmerId == null || amount == null) {
            throw new IllegalArgumentException("Crop details are incomplete for cropId: " + request.getCropId());
        }

        Transaction transaction = new Transaction();
        transaction.setCropId(request.getCropId());
        transaction.setDealerId(dealerId);
        transaction.setFarmerId(farmerId);
        transaction.setAmount(amount);
        transaction.setPaymentMethod(request.getPaymentMethod());

        // Check if crop is available for purchase
        Object statusObj = cropDetails.get("status");
        String cropStatus = statusObj != null ? statusObj.toString() : null;
        if (cropStatus == null || !"AVAILABLE".equalsIgnoreCase(cropStatus)) {
            transaction.setStatus(TransactionStatus.FAILED);
            transaction.setFailureReason("Crop is not available for purchase. Current status: " + (cropStatus != null ? cropStatus : "UNKNOWN"));
            Transaction failed = transactionRepository.save(transaction);
            log.warn("Payment initiation failed for cropId {}: Crop is not AVAILABLE (status: {})", request.getCropId(), cropStatus);
            return mapToResponse(failed);
        }

        // Check if dealer has added bank details
        if (!userServiceClient.hasBankDetails(dealerId)) {
            transaction.setStatus(TransactionStatus.FAILED);
            transaction.setFailureReason("Dealer has not added bank details. Payment cannot proceed.");
            Transaction failed = transactionRepository.save(transaction);
            return mapToResponse(failed);
        }

        // Check if farmer has added bank details
        if (!userServiceClient.hasBankDetails(farmerId)) {
            transaction.setStatus(TransactionStatus.FAILED);
            transaction.setFailureReason("Farmer has not added bank details. Payment cannot proceed.");
            Transaction failed = transactionRepository.save(transaction);
            return mapToResponse(failed);
        }

        transaction.setStatus(TransactionStatus.INITIATED);
        Transaction saved = transactionRepository.save(transaction);

        // Generate hosted Razorpay payment link via dedicated RazorpayService
        RazorpayService.PaymentLinkData linkData = razorpayService.createPaymentLink(
                saved.getTransactionId(),
                saved.getAmount(),
                saved.getCropId()
        );
        saved.setPaymentLinkId(linkData.paymentLinkId());
        saved.setPaymentLinkUrl(linkData.paymentLinkUrl());
        saved = transactionRepository.save(saved);

        return mapToResponse(saved);
    }

    private Transaction getTransaction(Long id) {
        return transactionRepository.findById(id)
                .orElseThrow(() ->
                        new TransactionNotFoundException(
                                "Transaction not found with id: " + id));
    }

    private void generateReports(Transaction transaction) {
        boolean cropUpdated = cropServiceClient.updateCropStatus(
                transaction.getCropId(),
                "SOLD"
        );
        if (!cropUpdated) {
            log.warn("Failed to mark crop {} as SOLD for transaction {}", transaction.getCropId(), transaction.getTransactionId());
        }

        reportingServiceClient.generateInvoice(
                transaction.getTransactionId(),
                transaction.getCropId(),
                transaction.getDealerId(),
                transaction.getAmount()
        );

        reportingServiceClient.generateReceipt(
                transaction.getTransactionId(),
                transaction.getCropId(),
                transaction.getFarmerId(),
                transaction.getAmount()
        );
    }


    @Transactional
    public TransactionResponse handleRazorpayCallback(
            Long transactionId,
            String paymentId,
            String paymentLinkId,
            String linkStatus,
            String signature) {

        Transaction transaction = getTransaction(transactionId);

        if (transaction.getStatus() == TransactionStatus.SUCCESS) {
            generateReports(transaction);
            return mapToResponse(transaction);
        }

        boolean isFailure = "failed".equalsIgnoreCase(linkStatus)
                || "failure".equalsIgnoreCase(linkStatus)
                || "cancelled".equalsIgnoreCase(linkStatus)
                || "canceled".equalsIgnoreCase(linkStatus);

        boolean isPaid = !isFailure && (
                "paid".equalsIgnoreCase(linkStatus)
                || "SUCCESS".equalsIgnoreCase(linkStatus)
                || (paymentId != null && !paymentId.isBlank())
                || (linkStatus == null && paymentId == null && transaction.getStatus() == TransactionStatus.INITIATED)
        );
        boolean isValidSignature = razorpayService.verifySignature(paymentLinkId, paymentId, linkStatus, signature);

        if (isPaid && isValidSignature) {
            transaction.setStatus(TransactionStatus.SUCCESS);
            transaction.setRazorpayPaymentId(paymentId != null ? paymentId : "pay_" + transactionId);
            if (signature != null && !signature.isBlank()) {
                transaction.setRazorpaySignature(signature);
            }
            if (paymentLinkId != null && !paymentLinkId.isBlank()) {
                transaction.setPaymentLinkId(paymentLinkId);
            }
            transaction.setFailureReason(null);
            Transaction updated = transactionRepository.save(transaction);
            generateReports(updated);
            log.info("Transaction {} marked SUCCESS via Razorpay callback, crop {} marked SOLD", transactionId, updated.getCropId());
            return mapToResponse(updated);
        } else {
            transaction.setStatus(TransactionStatus.FAILED);
            transaction.setFailureReason(isFailure ? "Payment cancelled or declined by issuing bank at Razorpay gateway" : "Razorpay payment link verification failed or status not paid");
            Transaction updated = transactionRepository.save(transaction);
            // Ensure crop remains AVAILABLE if transaction fails
            try {
                cropServiceClient.updateCropStatus(transaction.getCropId(), "AVAILABLE");
            } catch (Exception e) {
                log.warn("Could not reset crop status to AVAILABLE for failed txn {}: {}", transactionId, e.getMessage());
            }
            log.warn("Transaction {} marked FAILED via Razorpay Payment Link callback", transactionId);
            return mapToResponse(updated);
        }
    }


    public TransactionResponse getTransactionById(Long transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new TransactionNotFoundException("Transaction not found with id: " + transactionId));
        return mapToResponse(transaction);
    }

    public List<TransactionResponse> getTransactionsByDealer(Long dealerId) {
        return transactionRepository.findByDealerIdOrderByTransactionIdDesc(dealerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getTransactionsByFarmer(Long farmerId) {
        return transactionRepository.findByFarmerIdOrderByTransactionIdDesc(farmerId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    public List<TransactionResponse> getAllTransactions() {
        return transactionRepository.findAllByOrderByTransactionIdDesc().stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private TransactionResponse mapToResponse(Transaction transaction) {
        return new TransactionResponse(
                transaction.getTransactionId(),
                transaction.getCropId(),
                transaction.getDealerId(),
                transaction.getFarmerId(),
                transaction.getAmount(),
                transaction.getPaymentMethod(),
                transaction.getStatus(),
                transaction.getFailureReason(),
                transaction.getRazorpayOrderId(),
                razorpayService.getKeyId(),
                "INR",
                transaction.getPaymentLinkId(),
                transaction.getPaymentLinkUrl()
        );
    }
}
