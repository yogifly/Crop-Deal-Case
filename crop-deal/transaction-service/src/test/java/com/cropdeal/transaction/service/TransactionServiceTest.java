package com.cropdeal.transaction.service;

import com.cropdeal.transaction.client.CropServiceClient;
import com.cropdeal.transaction.client.ReportingServiceClient;
import com.cropdeal.transaction.client.UserServiceClient;
import com.cropdeal.transaction.dto.InitiateTransactionRequest;
import com.cropdeal.transaction.dto.TransactionCallbackRequest;
import com.cropdeal.transaction.dto.TransactionResponse;
import com.cropdeal.transaction.entity.PaymentMethod;
import com.cropdeal.transaction.entity.Transaction;
import com.cropdeal.transaction.entity.TransactionStatus;
import com.cropdeal.transaction.exception.TransactionNotFoundException;
import com.cropdeal.transaction.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock
    private TransactionRepository transactionRepository;

    @Mock
    private CropServiceClient cropServiceClient;

    @Mock
    private ReportingServiceClient reportingServiceClient;

    @Mock
    private UserServiceClient userServiceClient;

    @Mock
    private RazorpayService razorpayService;

    @InjectMocks
    private TransactionService transactionService;

    private Transaction sampleTransaction;
    private Map<String, Object> sampleCropDetails;

    @BeforeEach
    void setUp() {
        sampleTransaction = new Transaction();
        sampleTransaction.setTransactionId(1L);
        sampleTransaction.setCropId(10L);
        sampleTransaction.setDealerId(20L);
        sampleTransaction.setFarmerId(30L);
        sampleTransaction.setAmount(new BigDecimal("1500.00"));
        sampleTransaction.setPaymentMethod(PaymentMethod.UPI);
        sampleTransaction.setStatus(TransactionStatus.INITIATED);

        sampleCropDetails = new HashMap<>();
        sampleCropDetails.put("cropId", 10L);
        sampleCropDetails.put("farmerId", 30L);
        sampleCropDetails.put("price", new BigDecimal("1500.00"));
        sampleCropDetails.put("status", "AVAILABLE");
    }

    @Test
    void testInitiateTransaction_Success() {
        InitiateTransactionRequest req = new InitiateTransactionRequest();
        req.setCropId(10L);
        req.setPaymentMethod(PaymentMethod.UPI);

        when(cropServiceClient.getCropDetails(10L)).thenReturn(sampleCropDetails);
        when(userServiceClient.hasBankDetails(20L)).thenReturn(true);
        when(userServiceClient.hasBankDetails(30L)).thenReturn(true);
        when(transactionRepository.save(any(Transaction.class))).thenReturn(sampleTransaction);
        when(razorpayService.createPaymentLink(any(), any(), any()))
                .thenReturn(new RazorpayService.PaymentLinkData("plink_1", "https://rzp.io/i/plink1"));

        TransactionResponse response = transactionService.initiateTransaction(req, 20L);

        assertNotNull(response);
        assertEquals(TransactionStatus.INITIATED, response.getStatus());
        assertEquals(new BigDecimal("1500.00"), response.getAmount());
        assertEquals(30L, response.getFarmerId());
        verify(transactionRepository, atLeastOnce()).save(any(Transaction.class));
        verify(razorpayService, times(1)).createPaymentLink(any(), any(), any());
    }

    @Test
    void testInitiateTransaction_FailedWhenDealerHasNoBankDetails() {
        InitiateTransactionRequest req = new InitiateTransactionRequest();
        req.setCropId(10L);
        req.setPaymentMethod(PaymentMethod.UPI);

        when(cropServiceClient.getCropDetails(10L)).thenReturn(sampleCropDetails);
        when(userServiceClient.hasBankDetails(20L)).thenReturn(false);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(i -> i.getArgument(0));

        TransactionResponse response = transactionService.initiateTransaction(req, 20L);

        assertNotNull(response);
        assertEquals(TransactionStatus.FAILED, response.getStatus());
        assertEquals("Dealer has not added bank details. Payment cannot proceed.", response.getFailureReason());
        verify(transactionRepository, times(1)).save(any(Transaction.class));
    }

    @Test
    void testInitiateTransaction_FailedWhenFarmerHasNoBankDetails() {
        InitiateTransactionRequest req = new InitiateTransactionRequest();
        req.setCropId(10L);
        req.setPaymentMethod(PaymentMethod.UPI);

        when(cropServiceClient.getCropDetails(10L)).thenReturn(sampleCropDetails);
        when(userServiceClient.hasBankDetails(20L)).thenReturn(true);
        when(userServiceClient.hasBankDetails(30L)).thenReturn(false);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(i -> i.getArgument(0));

        TransactionResponse response = transactionService.initiateTransaction(req, 20L);

        assertNotNull(response);
        assertEquals(TransactionStatus.FAILED, response.getStatus());
        assertEquals("Farmer has not added bank details. Payment cannot proceed.", response.getFailureReason());
        verify(transactionRepository, times(1)).save(any(Transaction.class));
    }

    @Test
    void testInitiateTransaction_CropNotFound_ThrowsException() {
        InitiateTransactionRequest req = new InitiateTransactionRequest();
        req.setCropId(999L);
        req.setPaymentMethod(PaymentMethod.UPI);

        when(cropServiceClient.getCropDetails(999L)).thenReturn(null);

        assertThrows(IllegalArgumentException.class, () -> transactionService.initiateTransaction(req, 20L));
    }

    @Test
    void testInitiateTransaction_CropNotAvailable_FailsPayment() {
        InitiateTransactionRequest req = new InitiateTransactionRequest();
        req.setCropId(10L);
        req.setPaymentMethod(PaymentMethod.UPI);

        sampleCropDetails.put("status", "SOLD");
        when(cropServiceClient.getCropDetails(10L)).thenReturn(sampleCropDetails);
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(i -> i.getArgument(0));

        TransactionResponse response = transactionService.initiateTransaction(req, 20L);

        assertNotNull(response);
        assertEquals(TransactionStatus.FAILED, response.getStatus());
        assertTrue(response.getFailureReason().contains("Crop is not available for purchase"));
        verify(transactionRepository, times(1)).save(any(Transaction.class));
        verify(razorpayService, never()).createPaymentLink(any(), any(), any());
    }



    @Test
    void testHandleRazorpayCallback_Success() {
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(sampleTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(i -> i.getArgument(0));
        when(razorpayService.verifySignature(any(), any(), any(), any())).thenReturn(true);

        TransactionResponse response = transactionService.handleRazorpayCallback(
                1L, "pay_123", "plink_1", "paid", "sig_123");

        assertEquals(TransactionStatus.SUCCESS, response.getStatus());
        verify(cropServiceClient, times(1)).updateCropStatus(10L, "SOLD");
        verify(reportingServiceClient, times(1)).generateInvoice(1L, 10L, 20L, new BigDecimal("1500.00"));
        verify(reportingServiceClient, times(1)).generateReceipt(1L, 10L, 30L, new BigDecimal("1500.00"));
    }

    @Test
    void testHandleRazorpayCallback_FailedWhenUnpaid() {
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(sampleTransaction));
        when(transactionRepository.save(any(Transaction.class))).thenAnswer(i -> i.getArgument(0));

        TransactionResponse response = transactionService.handleRazorpayCallback(
                1L, null, "plink_1", "unpaid", null);

        assertEquals(TransactionStatus.FAILED, response.getStatus());
    }

    @Test
    void testHandleRazorpayCallback_AlreadySuccess_CallsGenerateReports() {
        sampleTransaction.setStatus(TransactionStatus.SUCCESS);
        when(transactionRepository.findById(1L)).thenReturn(Optional.of(sampleTransaction));

        TransactionResponse response = transactionService.handleRazorpayCallback(
                1L, "pay_123", "plink_1", "paid", "sig_123");

        assertEquals(TransactionStatus.SUCCESS, response.getStatus());
        verify(cropServiceClient, times(1)).updateCropStatus(10L, "SOLD");
        verify(reportingServiceClient, times(1)).generateInvoice(1L, 10L, 20L, new BigDecimal("1500.00"));
        verify(reportingServiceClient, times(1)).generateReceipt(1L, 10L, 30L, new BigDecimal("1500.00"));
    }
}
