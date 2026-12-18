package com.cropdeal.reporting.service;

import com.cropdeal.reporting.dto.AdminReportResponse;
import com.cropdeal.reporting.entity.Invoice;
import com.cropdeal.reporting.entity.Receipt;
import com.cropdeal.reporting.repository.InvoiceRepository;
import com.cropdeal.reporting.repository.ReceiptRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Collections;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportingServiceTest {

    @Mock
    private InvoiceRepository invoiceRepository;

    @Mock
    private ReceiptRepository receiptRepository;

    @InjectMocks
    private ReportingService reportingService;

    private Invoice sampleInvoice;
    private Receipt sampleReceipt;

    @BeforeEach
    void setUp() {
        sampleInvoice = new Invoice();
        sampleInvoice.setInvoiceId(1L);
        sampleInvoice.setTransactionId(10L);
        sampleInvoice.setCropId(5L);
        sampleInvoice.setDealerId(20L);
        sampleInvoice.setAmount(new BigDecimal("1000.00"));
        sampleInvoice.setDate(LocalDateTime.now());

        sampleReceipt = new Receipt();
        sampleReceipt.setReceiptId(1L);
        sampleReceipt.setTransactionId(10L);
        sampleReceipt.setCropId(5L);
        sampleReceipt.setFarmerId(30L);
        sampleReceipt.setAmount(new BigDecimal("1000.00"));
        sampleReceipt.setDate(LocalDateTime.now());
    }

    @Test
    void testGenerateAdminReport_ReturnsMetrics() {
        when(invoiceRepository.findAll()).thenReturn(Collections.singletonList(sampleInvoice));
        when(receiptRepository.findAll()).thenReturn(Collections.singletonList(sampleReceipt));
        when(invoiceRepository.sumTotalRevenue()).thenReturn(new BigDecimal("1000.00"));

        AdminReportResponse report = reportingService.generateAdminReport();

        assertNotNull(report);
        assertEquals(1, report.getTotalInvoices());
        assertEquals(1, report.getTotalReceipts());
        assertEquals(new BigDecimal("1000.00"), report.getTotalTradingVolume());
        assertEquals(new BigDecimal("1000.00"), report.getAverageTransactionAmount());
    }

    @Test
    void testExportReportToCsv_ContainsHeadersAndData() {
        when(invoiceRepository.findAll()).thenReturn(Collections.singletonList(sampleInvoice));

        String csv = reportingService.exportReportToCsv();

        assertNotNull(csv);
        assertTrue(csv.contains("Type,Number,TransactionId,CropId,PartyId,Amount,Date"));
        assertTrue(csv.contains("INVOICE,1,10,5,20,1000.00"));
    }
}
