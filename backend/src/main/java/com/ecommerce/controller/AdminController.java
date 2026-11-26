package com.ecommerce.controller;

import com.ecommerce.dto.*;
import com.ecommerce.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<DashboardDto>> getDashboard() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getDashboard()));
    }

    @GetMapping("/commissions")
    public ResponseEntity<ApiResponse<List<CommissionDto>>> getCommissions() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getCommissions()));
    }

    @GetMapping("/statistics")
    public ResponseEntity<ApiResponse<Map<String, BigDecimal>>> getStatistics() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getCommissionStats()));
    }

    @GetMapping("/clients")
    public ResponseEntity<ApiResponse<List<UserDto>>> getClients() {
        return ResponseEntity.ok(ApiResponse.ok(adminService.getClients()));
    }
}
