package com.ecommerce.repository;

import com.ecommerce.entity.Order;
import com.ecommerce.entity.OrderStatus;
import com.ecommerce.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByUserOrderByCreatedAtDesc(User user);

    Optional<Order> findByIdAndUser(Long id, User user);

    List<Order> findAllByOrderByCreatedAtDesc();

    long countByStatus(OrderStatus status);

    long countByCreatedAtAfter(LocalDateTime date);

    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.status NOT IN ('CANCELLED')")
    BigDecimal sumTotalRevenue();

    @Query("SELECT COALESCE(SUM(o.total), 0) FROM Order o WHERE o.createdAt >= :start AND o.status NOT IN ('CANCELLED')")
    BigDecimal sumRevenueSince(@Param("start") LocalDateTime start);

    @Query("SELECT FUNCTION('DATE', o.createdAt) as day, SUM(o.total) as total FROM Order o " +
           "WHERE o.createdAt >= :start AND o.status NOT IN ('CANCELLED') " +
           "GROUP BY FUNCTION('DATE', o.createdAt) ORDER BY day")
    List<Object[]> salesByDaySince(@Param("start") LocalDateTime start);
}
