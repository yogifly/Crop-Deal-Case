package com.cropdeal.reporting.repository;

import com.cropdeal.reporting.entity.Receipt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReceiptRepository extends JpaRepository<Receipt, Long> {

    List<Receipt> findByFarmerId(Long farmerId);

    List<Receipt> findByFarmerIdOrderByReceiptIdDesc(Long farmerId);

    List<Receipt> findAllByOrderByReceiptIdDesc();

    Optional<Receipt> findByTransactionId(Long transactionId);

}
