package com.ecommerce.service;

import com.ecommerce.dto.OrderDto;
import com.ecommerce.dto.OrderRequest;
import com.ecommerce.dto.UpdateOrderStatusRequest;
import com.ecommerce.entity.*;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CommissionRepository;
import com.ecommerce.repository.OrderRepository;
import com.ecommerce.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final CommissionRepository commissionRepository;
    private final CartService cartService;
    private final ProductRepository productRepository;

    @Value("${app.shipping-cost}")
    private BigDecimal shippingCost;

    @Value("${app.commission-rate}")
    private BigDecimal commissionRate;

    @Transactional
    public OrderDto createOrder(User user, OrderRequest request) {
        Cart cart = cartService.getOrCreateCart(user);
        if (cart.getItems().isEmpty()) {
            throw new BadRequestException("Votre panier est vide");
        }

        for (CartItem item : cart.getItems()) {
            if (item.getQuantity() > item.getProduct().getStock()) {
                throw new BadRequestException(
                        "Stock insuffisant pour " + item.getProduct().getName()
                );
            }
        }

        BigDecimal subtotal = cart.getItems().stream()
                .map(CartItem::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal total = subtotal.add(shippingCost);

        Order order = Order.builder()
                .orderNumber(generateOrderNumber())
                .user(user)
                .status(OrderStatus.PENDING)
                .subtotal(subtotal)
                .shippingCost(shippingCost)
                .total(total)
                .deliveryMode(request.getDeliveryMode())
                .paymentMode(request.getPaymentMode())
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .phone(request.getPhone())
                .address(request.getAddress())
                .city(request.getCity())
                .postalCode(request.getPostalCode())
                .items(new ArrayList<>())
                .build();

        for (CartItem cartItem : cart.getItems()) {
            Product product = cartItem.getProduct();
            OrderItem orderItem = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .quantity(cartItem.getQuantity())
                    .unitPrice(product.getEffectivePrice())
                    .build();
            order.getItems().add(orderItem);

            product.setStock(product.getStock() - cartItem.getQuantity());
            product.setSalesCount(product.getSalesCount() + cartItem.getQuantity());
            productRepository.save(product);
        }

        order = orderRepository.save(order);
        createCommission(order);
        cartService.clearCart(user);

        return EntityMapper.toOrderDto(order);
    }

    public List<OrderDto> getUserOrders(User user) {
        return orderRepository.findByUserOrderByCreatedAtDesc(user)
                .stream().map(EntityMapper::toOrderDto).toList();
    }

    public OrderDto getUserOrder(User user, Long id) {
        Order order = orderRepository.findByIdAndUser(id, user)
                .orElseThrow(() -> new ResourceNotFoundException("Commande non trouvée"));
        return EntityMapper.toOrderDto(order);
    }

    public List<OrderDto> getAllOrders() {
        return orderRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(EntityMapper::toOrderDto).toList();
    }

    public OrderDto getOrderById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commande non trouvée"));
        return EntityMapper.toOrderDto(order);
    }

    @Transactional
    public OrderDto updateStatus(Long id, UpdateOrderStatusRequest request) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Commande non trouvée"));

        if (request.getStatus() == OrderStatus.CANCELLED && order.getStatus() != OrderStatus.CANCELLED) {
            restoreStock(order);
        }

        order.setStatus(request.getStatus());
        return EntityMapper.toOrderDto(orderRepository.save(order));
    }

    private void restoreStock(Order order) {
        for (OrderItem item : order.getItems()) {
            Product product = item.getProduct();
            product.setStock(product.getStock() + item.getQuantity());
            product.setSalesCount(Math.max(0, product.getSalesCount() - item.getQuantity()));
            productRepository.save(product);
        }
    }

    private void createCommission(Order order) {
        BigDecimal rate = commissionRate;
        BigDecimal commissionAmount = order.getTotal()
                .multiply(rate)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        BigDecimal sellerAmount = order.getTotal().subtract(commissionAmount);

        Commission commission = Commission.builder()
                .order(order)
                .orderTotal(order.getTotal())
                .commissionRate(rate)
                .commissionAmount(commissionAmount)
                .sellerAmount(sellerAmount)
                .build();
        order.setCommission(commission);
        commissionRepository.save(commission);
    }

    private String generateOrderNumber() {
        String datePart = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy"));
        long count = orderRepository.count() + 1;
        return String.format("CMD-%s-%05d", datePart, count);
    }
}
