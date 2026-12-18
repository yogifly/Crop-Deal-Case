package com.cropdeal.reporting.service;

import com.cropdeal.reporting.client.ExternalDataClient;
import com.cropdeal.reporting.dto.ReceiptRequest;
import com.cropdeal.reporting.entity.Receipt;
import com.cropdeal.reporting.exception.ResourceNotFoundException;
import com.cropdeal.reporting.repository.ReceiptRepository;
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
public class ReceiptService {

    private final ReceiptRepository receiptRepository;
    private final ExternalDataClient externalDataClient;

    public ReceiptService(ReceiptRepository receiptRepository, ExternalDataClient externalDataClient) {
        this.receiptRepository = receiptRepository;
        this.externalDataClient = externalDataClient;
    }

    @Transactional
    public Receipt createReceipt(ReceiptRequest request) {
        Long txnId = request.getTransactionId();
        Optional<Receipt> existing = receiptRepository.findByTransactionId(txnId);
        if (existing.isPresent()) {
            log.info("Receipt already exists for transactionId={}", txnId);
            return existing.get();
        }

        Map<String, Object> txn = externalDataClient.getTransactionDetails(txnId);
        if (txn == null) {
            log.warn("Cannot create receipt: transaction not found with id={}", txnId);
            throw new ResourceNotFoundException("Transaction not found with id: " + txnId);
        }

        Long cropId = ((Number) txn.get("cropId")).longValue();
        Long dealerId = txn.get("dealerId") != null ? ((Number) txn.get("dealerId")).longValue() : null;
        Long farmerId = ((Number) txn.get("farmerId")).longValue();
        BigDecimal amount = new BigDecimal(txn.get("amount").toString());

        // Fetch farmer name
        String farmerName = null;
        Map<String, Object> farmer = externalDataClient.getUserDetails(farmerId);
        if (farmer != null && farmer.get("name") != null) {
            farmerName = farmer.get("name").toString();
        }

        // Fetch dealer name
        String dealerName = null;
        if (dealerId != null) {
            Map<String, Object> dealer = externalDataClient.getUserDetails(dealerId);
            if (dealer != null && dealer.get("name") != null) {
                dealerName = dealer.get("name").toString();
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

        Receipt receipt = new Receipt();
        receipt.setTransactionId(txnId);
        receipt.setCropId(cropId);
        receipt.setDealerId(dealerId);
        receipt.setFarmerId(farmerId);
        receipt.setDealerName(dealerName);
        receipt.setFarmerName(farmerName);
        receipt.setCropName(cropName);
        receipt.setCropType(cropType);
        receipt.setAmount(amount);
        receipt.setDate(LocalDateTime.now());

        Receipt saved = receiptRepository.save(receipt);
        log.info("Successfully created receipt id={} for transactionId={}, amount={}", saved.getReceiptId(), txnId, amount);
        return saved;
    }


    public Receipt getReceiptByTransactionId(Long transactionId) {
        return receiptRepository.findByTransactionId(transactionId)
                .orElseGet(() -> receiptRepository.findById(transactionId)
                        .orElseThrow(() -> new ResourceNotFoundException("Receipt not found for transaction id: " + transactionId)));
    }

    public List<Receipt> getReceiptsByFarmer(Long farmerId) {
        return receiptRepository.findByFarmerIdOrderByReceiptIdDesc(farmerId);
    }

    public List<Receipt> getAllReceipts() {
        return receiptRepository.findAllByOrderByReceiptIdDesc();
    }
}
