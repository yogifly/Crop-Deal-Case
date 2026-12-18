package com.cropdeal.transaction.dto;

import com.cropdeal.transaction.entity.PaymentMethod;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class InitiateTransactionRequest {

    @NotNull(message = "Crop ID is required")
    private Long cropId;


    private PaymentMethod paymentMethod = PaymentMethod.UPI;

}
