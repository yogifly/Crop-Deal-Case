package com.cropdeal.crop.dto;

import com.cropdeal.crop.entity.CropStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CropRequest {


    @NotBlank(message = "Crop name is required")
    private String cropName;

    @NotBlank(message = "Crop type is required (e.g. Grain, Vegetable, Fruit)")
    private String cropType;

    @NotNull(message = "Quantity is required")
    @Positive(message = "Quantity must be greater than zero")
    private Double quantity;

    @NotNull(message = "Price is required")
    @DecimalMin(value = "0.01", message = "Price must be greater than zero")
    private BigDecimal price;

    @NotBlank(message = "Location is required")
    private String location;

    private CropStatus status = CropStatus.AVAILABLE;

}
