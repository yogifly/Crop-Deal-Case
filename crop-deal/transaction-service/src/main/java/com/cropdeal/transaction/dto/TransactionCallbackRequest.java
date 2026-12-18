package com.cropdeal.transaction.dto;

import com.cropdeal.transaction.entity.TransactionStatus;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class TransactionCallbackRequest {

    @NotNull(message = "Transaction status is required (SUCCESS, FAILED)")
    private TransactionStatus status;

    private String failureReason;
}

