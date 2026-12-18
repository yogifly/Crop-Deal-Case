package com.cropdeal.crop.dto;

import com.cropdeal.crop.entity.CropStatus;
import lombok.*;

import java.math.BigDecimal;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CropResponse {

    private Long cropId;
    private Long farmerId;
    private String cropName;
    private String cropType;
    private Double quantity;
    private BigDecimal price;
    private String location;
    private CropStatus status;
}
