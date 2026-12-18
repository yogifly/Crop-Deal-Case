package com.cropdeal.reporting.service;

import com.cropdeal.reporting.dto.AdminReportResponse;
import com.cropdeal.reporting.entity.Invoice;
import com.cropdeal.reporting.entity.Receipt;
import com.cropdeal.reporting.repository.InvoiceRepository;
import com.cropdeal.reporting.repository.ReceiptRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Comparator;
import java.util.List;

@Slf4j
@Service
public class ReportingService {

    private final InvoiceRepository invoiceRepository;
    private final ReceiptRepository receiptRepository;

    public ReportingService(InvoiceRepository invoiceRepository, ReceiptRepository receiptRepository) {
        this.invoiceRepository = invoiceRepository;
        this.receiptRepository = receiptRepository;
    }

    public AdminReportResponse generateAdminReport() {
        log.info("Generating Admin Report...");
        List<Invoice> invoices = invoiceRepository.findAll();
        List<Receipt> receipts = receiptRepository.findAll();

        long totalInvoices = invoices.size();
        long totalReceipts = receipts.size();
        BigDecimal totalVolume = invoiceRepository.sumTotalRevenue();

        BigDecimal averageAmount = BigDecimal.ZERO;
        if (totalInvoices > 0) {
            averageAmount = totalVolume.divide(BigDecimal.valueOf(totalInvoices), 2, RoundingMode.HALF_UP);
        }

        AdminReportResponse report = new AdminReportResponse();
        report.setTotalInvoices(totalInvoices);
        report.setTotalReceipts(totalReceipts);
        report.setTotalTradingVolume(totalVolume);
        report.setAverageTransactionAmount(averageAmount);
        List<Invoice> recentInvoices = invoices.stream()
                .sorted(Comparator.comparing(Invoice::getInvoiceId, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(10)
                .toList();
        List<Receipt> recentReceipts = receipts.stream()
                .sorted(Comparator.comparing(Receipt::getReceiptId, Comparator.nullsLast(Comparator.reverseOrder())))
                .limit(10)
                .toList();

        report.setRecentInvoices(recentInvoices);
        report.setRecentReceipts(recentReceipts);

        log.info("Admin Report generated: totalInvoices={}, totalReceipts={}, totalVolume={}",
                totalInvoices, totalReceipts, totalVolume);

        return report;
    }

    public String exportReportToCsv() {
        log.info("Exporting report data to CSV format");
        StringBuilder csv = new StringBuilder();
        csv.append("Type,Number,TransactionId,CropId,PartyId,Amount,Date\n");

        for (Invoice inv : invoiceRepository.findAll()) {
            csv.append("INVOICE,")
               .append(inv.getInvoiceId() != null ? inv.getInvoiceId() : "").append(",")
               .append(inv.getTransactionId() != null ? inv.getTransactionId() : "").append(",")
               .append(inv.getCropId() != null ? inv.getCropId() : "").append(",")
               .append(inv.getDealerId() != null ? inv.getDealerId() : "").append(",")
               .append(inv.getAmount() != null ? inv.getAmount() : "").append(",")
               .append(inv.getDate() != null ? inv.getDate() : "").append("\n");
        }

        for (Receipt rcp : receiptRepository.findAll()) {
            csv.append("RECEIPT,")
               .append(rcp.getReceiptId() != null ? rcp.getReceiptId() : "").append(",")
               .append(rcp.getTransactionId() != null ? rcp.getTransactionId() : "").append(",")
               .append(rcp.getCropId() != null ? rcp.getCropId() : "").append(",")
               .append(rcp.getFarmerId() != null ? rcp.getFarmerId() : "").append(",")
               .append(rcp.getAmount() != null ? rcp.getAmount() : "").append(",")
               .append(rcp.getDate() != null ? rcp.getDate() : "").append("\n");
        }

        return csv.toString();
    }
}
