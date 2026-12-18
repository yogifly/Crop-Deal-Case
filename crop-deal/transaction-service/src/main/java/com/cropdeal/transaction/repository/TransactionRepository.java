package com.cropdeal.transaction.repository;

import com.cropdeal.transaction.entity.Transaction;
import com.cropdeal.transaction.entity.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Long> {

    List<Transaction> findByDealerId(Long dealerId);

    List<Transaction> findByDealerIdOrderByTransactionIdDesc(Long dealerId);

    List<Transaction> findByFarmerId(Long farmerId);

    List<Transaction> findByFarmerIdOrderByTransactionIdDesc(Long farmerId);

    List<Transaction> findByCropId(Long cropId);

    List<Transaction> findByStatus(TransactionStatus status);

    List<Transaction> findAllByOrderByTransactionIdDesc();

}
