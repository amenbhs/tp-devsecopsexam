package com.ecommerce.mapper;

import com.ecommerce.dto.*;
import com.ecommerce.entity.*;

import java.util.List;
import java.util.stream.Collectors;

public final class EntityMapper {

    private EntityMapper() {}

    public static CategoryDto toCategoryDto(Category category) {
        return CategoryDto.builder()
                .id(category.getId())
                .name(category.getName())
                .description(category.getDescription())
                .active(category.isActive())
                .createdAt(category.getCreatedAt())
                .build();
    }

    public static ProductDto toProductDto(Product product) {
        return ProductDto.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .price(product.getPrice())
                .discountPrice(product.getDiscountPrice())
                .effectivePrice(product.getEffectivePrice())
                .stock(product.getStock())
                .reference(product.getReference())
                .image(product.getImage())
                .active(product.isActive())
                .salesCount(product.getSalesCount())
                .categoryId(product.getCategory() != null ? product.getCategory().getId() : null)
                .categoryName(product.getCategory() != null ? product.getCategory().getName() : null)
                .createdAt(product.getCreatedAt())
                .build();
    }

    public static CartItemDto toCartItemDto(CartItem item) {
        Product p = item.getProduct();
        return CartItemDto.builder()
                .id(item.getId())
                .productId(p.getId())
                .productName(p.getName())
                .productImage(p.getImage())
                .unitPrice(p.getEffectivePrice())
                .quantity(item.getQuantity())
                .availableStock(p.getStock())
                .subtotal(item.getSubtotal())
                .build();
    }

    public static OrderItemDto toOrderItemDto(OrderItem item) {
        Product p = item.getProduct();
        return OrderItemDto.builder()
                .id(item.getId())
                .productId(p.getId())
                .productName(p.getName())
                .productImage(p.getImage())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .subtotal(item.getSubtotal())
                .build();
    }

    public static OrderDto toOrderDto(Order order) {
        User user = order.getUser();
        return OrderDto.builder()
                .id(order.getId())
                .orderNumber(order.getOrderNumber())
                .status(order.getStatus())
                .subtotal(order.getSubtotal())
                .shippingCost(order.getShippingCost())
                .total(order.getTotal())
                .deliveryMode(order.getDeliveryMode())
                .paymentMode(order.getPaymentMode())
                .firstName(order.getFirstName())
                .lastName(order.getLastName())
                .phone(order.getPhone())
                .address(order.getAddress())
                .city(order.getCity())
                .postalCode(order.getPostalCode())
                .clientName(user != null ? user.getFirstName() + " " + user.getLastName() : null)
                .clientEmail(user != null ? user.getEmail() : null)
                .items(order.getItems().stream().map(EntityMapper::toOrderItemDto).collect(Collectors.toList()))
                .createdAt(order.getCreatedAt())
                .build();
    }

    public static UserDto toUserDto(User user) {
        return UserDto.builder()
                .id(user.getId())
                .firstName(user.getFirstName())
                .lastName(user.getLastName())
                .email(user.getEmail())
                .phone(user.getPhone())
                .address(user.getAddress())
                .city(user.getCity())
                .postalCode(user.getPostalCode())
                .role(user.getRole().name())
                .active(user.isActive())
                .createdAt(user.getCreatedAt())
                .build();
    }

    public static CommissionDto toCommissionDto(Commission commission) {
        return CommissionDto.builder()
                .id(commission.getId())
                .orderId(commission.getOrder().getId())
                .orderNumber(commission.getOrder().getOrderNumber())
                .orderTotal(commission.getOrderTotal())
                .commissionRate(commission.getCommissionRate())
                .commissionAmount(commission.getCommissionAmount())
                .sellerAmount(commission.getSellerAmount())
                .createdAt(commission.getCreatedAt())
                .build();
    }
}
