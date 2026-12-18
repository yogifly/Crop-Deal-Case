package com.cropdeal.reporting.dto;

import com.cropdeal.reporting.entity.Invoice;
import com.cropdeal.reporting.entity.Receipt;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@AllArgsConstructor

public class AdminReportResponse {

    private long totalInvoices;
    private long totalReceipts;
    private BigDecimal totalTradingVolume;
    private BigDecimal averageTransactionAmount;
    private LocalDateTime generatedAt;
    private List<Invoice> recentInvoices;
    private List<Receipt> recentReceipts;

    public AdminReportResponse() {
        this.generatedAt = LocalDateTime.now();
    }
}
