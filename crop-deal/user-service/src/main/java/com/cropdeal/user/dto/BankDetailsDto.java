package com.cropdeal.user.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class BankDetailsDto {

    @NotBlank(message = "Bank account number is required")
    private String bankAccountNo;

    @NotBlank(message = "Bank name is required")
    private String bankName;

}
