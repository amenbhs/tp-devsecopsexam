package com.ecommerce.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Data
@Builder
@AllArgsConstructor
public class DashboardDto {
    private BigDecimal totalRevenue;
    private long totalOrders;
    private long totalClients;
    private long totalProducts;
    private long ordersToday;
    private long lowStockProducts;
    private long pendingOrders;
    private List<Map<String, Object>> salesByDay;
    private List<ProductDto> topProducts;
}
