package com.cropdeal.transaction.dto;

import com.cropdeal.transaction.entity.PaymentMethod;
import com.cropdeal.transaction.entity.TransactionStatus;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionResponse {

    private Long transactionId;
    private Long cropId;
    private Long dealerId;
    private Long farmerId;
    private BigDecimal amount;
    private PaymentMethod paymentMethod;
    private TransactionStatus status;
    private String failureReason;
    private String razorpayOrderId;
    private String razorpayKeyId;
    private String currency = "INR";
    private String paymentLinkId;
    private String paymentLinkUrl;
}
