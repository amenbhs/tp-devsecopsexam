package com.ecommerce.service;

import com.ecommerce.dto.*;
import com.ecommerce.entity.Role;
import com.ecommerce.entity.User;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CommissionRepository;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CommissionRepository commissionRepository;
    private final ProductService productService;

    public DashboardDto getDashboard() {
        LocalDateTime startOfDay = LocalDate.now().atStartOfDay();
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);

        List<Map<String, Object>> salesByDay = orderRepository.salesByDaySince(thirtyDaysAgo)
                .stream()
                .map(row -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("date", row[0].toString());
                    map.put("total", row[1]);
                    return map;
                })
                .toList();

        return DashboardDto.builder()
                .totalRevenue(orderRepository.sumTotalRevenue())
                .totalOrders(orderRepository.count())
                .totalClients(userRepository.countByRole(Role.ROLE_CLIENT))
                .totalProducts(productRepository.countByActiveTrue())
                .ordersToday(orderRepository.countByCreatedAtAfter(startOfDay))
                .lowStockProducts(productRepository.findByActiveTrueAndStockLessThanEqual(5).size())
                .pendingOrders(orderRepository.countByStatus(com.ecommerce.entity.OrderStatus.PENDING))
                .salesByDay(salesByDay)
                .topProducts(productService.getPopular())
                .build();
    }

    public List<CommissionDto> getCommissions() {
        return commissionRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(EntityMapper::toCommissionDto).toList();
    }

    public Map<String, BigDecimal> getCommissionStats() {
        LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();
        Map<String, BigDecimal> stats = new HashMap<>();
        stats.put("totalCommissions", commissionRepository.sumTotalCommissions());
        stats.put("monthlyCommissions", commissionRepository.sumCommissionsSince(startOfMonth));
        stats.put("totalRevenue", orderRepository.sumTotalRevenue());
        return stats;
    }

    public List<UserDto> getClients() {
        return userRepository.findByRole(Role.ROLE_CLIENT)
                .stream().map(EntityMapper::toUserDto).toList();
    }
}
