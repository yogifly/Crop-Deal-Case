package com.cropdeal.reporting.service;

import com.cropdeal.reporting.client.ExternalDataClient;
import com.cropdeal.reporting.dto.InvoiceRequest;
import com.cropdeal.reporting.entity.Invoice;
import com.cropdeal.reporting.exception.ResourceNotFoundException;
import com.cropdeal.reporting.repository.InvoiceRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
public class InvoiceService {

    private final InvoiceRepository invoiceRepository;
    private final ExternalDataClient externalDataClient;

    public InvoiceService(InvoiceRepository invoiceRepository, ExternalDataClient externalDataClient) {
        this.invoiceRepository = invoiceRepository;
        this.externalDataClient = externalDataClient;
    }

    @Transactional
    public Invoice createInvoice(InvoiceRequest request) {
        Long txnId = request.getTransactionId();
        Optional<Invoice> existing = invoiceRepository.findByTransactionId(txnId);
        if (existing.isPresent()) {
            log.info("Invoice already exists for transactionId={}", txnId);
            return existing.get();
        }

        Map<String, Object> txn = externalDataClient.getTransactionDetails(txnId);
        if (txn == null) {
            log.warn("Cannot create invoice: transaction not found with id={}", txnId);
            throw new ResourceNotFoundException("Transaction not found with id: " + txnId);
        }

        Long cropId = ((Number) txn.get("cropId")).longValue();
        Long dealerId = ((Number) txn.get("dealerId")).longValue();
        Long farmerId = txn.get("farmerId") != null ? ((Number) txn.get("farmerId")).longValue() : null;
        BigDecimal amount = new BigDecimal(txn.get("amount").toString());

        // Fetch dealer name
        String dealerName = null;
        Map<String, Object> dealer = externalDataClient.getUserDetails(dealerId);
        if (dealer != null && dealer.get("name") != null) {
            dealerName = dealer.get("name").toString();
        }

        // Fetch farmer name
        String farmerName = null;
        if (farmerId != null) {
            Map<String, Object> farmer = externalDataClient.getUserDetails(farmerId);
            if (farmer != null && farmer.get("name") != null) {
                farmerName = farmer.get("name").toString();
            }
        }

        // Fetch crop details
        String cropName = null;
        String cropType = null;
        Map<String, Object> crop = externalDataClient.getCropDetails(cropId);
        if (crop != null) {
            if (crop.get("cropName") != null) cropName = crop.get("cropName").toString();
            if (crop.get("cropType") != null) cropType = crop.get("cropType").toString();
        }

        Invoice invoice = new Invoice();
        invoice.setTransactionId(txnId);
        invoice.setCropId(cropId);
        invoice.setDealerId(dealerId);
        invoice.setFarmerId(farmerId);
        invoice.setDealerName(dealerName);
        invoice.setFarmerName(farmerName);
        invoice.setCropName(cropName);
        invoice.setCropType(cropType);
        invoice.setAmount(amount);
        invoice.setDate(LocalDateTime.now());

        Invoice saved = invoiceRepository.save(invoice);
        log.info("Successfully created invoice id={} for transactionId={}, amount={}", saved.getInvoiceId(), txnId, amount);
        return saved;
    }

    public Invoice getInvoiceByTransactionId(Long transactionId) {
        return invoiceRepository.findByTransactionId(transactionId)
                .orElseGet(() -> invoiceRepository.findById(transactionId)
                        .orElseThrow(() -> new ResourceNotFoundException("Invoice not found for transaction id: " + transactionId)));
    }

    public List<Invoice> getInvoicesByDealer(Long dealerId) {
        return invoiceRepository.findByDealerIdOrderByInvoiceIdDesc(dealerId);
    }

    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAllByOrderByInvoiceIdDesc();
    }
}
