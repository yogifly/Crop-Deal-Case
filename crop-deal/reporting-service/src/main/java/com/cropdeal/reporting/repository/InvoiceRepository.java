package com.cropdeal.reporting.repository;

import com.cropdeal.reporting.entity.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {

    List<Invoice> findByDealerId(Long dealerId);

    List<Invoice> findByDealerIdOrderByInvoiceIdDesc(Long dealerId);

    List<Invoice> findAllByOrderByInvoiceIdDesc();

    Optional<Invoice> findByTransactionId(Long transactionId);

    @Query("SELECT COALESCE(SUM(i.amount), 0) FROM Invoice i")
    BigDecimal sumTotalRevenue();
}
