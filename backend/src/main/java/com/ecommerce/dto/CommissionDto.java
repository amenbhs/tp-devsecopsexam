package com.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class CommissionDto {
    private Long id;
    private Long orderId;
    private String orderNumber;
    private BigDecimal orderTotal;
    private BigDecimal commissionRate;
    private BigDecimal commissionAmount;
    private BigDecimal sellerAmount;
    private LocalDateTime createdAt;
}
