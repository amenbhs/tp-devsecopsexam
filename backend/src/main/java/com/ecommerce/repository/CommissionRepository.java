package com.ecommerce.repository;

import com.ecommerce.entity.Commission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface CommissionRepository extends JpaRepository<Commission, Long> {

    List<Commission> findAllByOrderByCreatedAtDesc();

    @Query("SELECT COALESCE(SUM(c.commissionAmount), 0) FROM Commission c")
    BigDecimal sumTotalCommissions();

    @Query("SELECT COALESCE(SUM(c.commissionAmount), 0) FROM Commission c WHERE c.createdAt >= :start")
    BigDecimal sumCommissionsSince(@Param("start") LocalDateTime start);

    List<Commission> findByCreatedAtAfterOrderByCreatedAtDesc(LocalDateTime start);
}
