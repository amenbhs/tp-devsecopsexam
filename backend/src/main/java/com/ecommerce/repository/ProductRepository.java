package com.ecommerce.repository;

import com.ecommerce.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    List<Product> findByActiveTrue();

    List<Product> findByActiveTrueAndCategoryId(Long categoryId);

    @Query("SELECT p FROM Product p WHERE p.active = true AND " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Product> searchActive(@Param("search") String search);

    @Query("SELECT p FROM Product p WHERE p.active = true AND p.category.id = :categoryId AND " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :search, '%'))")
    List<Product> searchActiveByCategory(@Param("search") String search, @Param("categoryId") Long categoryId);

    List<Product> findTop8ByActiveTrueOrderBySalesCountDesc();

    List<Product> findTop8ByActiveTrueOrderByCreatedAtDesc();

    List<Product> findByActiveTrueAndStockLessThanEqual(Integer stock);

    long countByActiveTrue();

    java.util.Optional<Product> findByReference(String reference);
}
