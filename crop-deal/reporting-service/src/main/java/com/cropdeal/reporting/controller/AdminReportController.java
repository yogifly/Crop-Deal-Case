package com.cropdeal.reporting.controller;

import com.cropdeal.reporting.dto.AdminReportResponse;
import com.cropdeal.reporting.service.ReportingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;

@RestController
@RequestMapping("/api/admin/reports")
@Tag(name = "Admin Reports")
public class AdminReportController {

    private final ReportingService reportingService;

    public AdminReportController(ReportingService reportingService) {
        this.reportingService = reportingService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Generate platform performance and trading summary report (Admin)")
    public AdminReportResponse getAdminReport() {
        return reportingService.generateAdminReport();
    }

    @GetMapping(value = "/export", produces = "text/csv")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Export trading reports to downloadable CSV format (Admin)")
    public ResponseEntity<byte[]> exportReport() {
        String csvData = reportingService.exportReportToCsv();
        byte[] csvBytes = csvData.getBytes(StandardCharsets.UTF_8);

        String filename = "cropdeal_trading_report_" + LocalDate.now() + ".csv";

        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csvBytes);
    }
}
