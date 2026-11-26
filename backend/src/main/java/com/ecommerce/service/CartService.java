package com.ecommerce.service;

import com.ecommerce.dto.*;
import com.ecommerce.entity.*;
import com.ecommerce.exception.BadRequestException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.CartItemRepository;
import com.ecommerce.repository.CartRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final CartItemRepository cartItemRepository;
    private final ProductService productService;

    @Value("${app.shipping-cost}")
    private BigDecimal shippingCost;

    public CartDto getCart(User user) {
        Cart cart = getOrCreateCart(user);
        return toCartDto(cart);
    }

    @Transactional
    public CartDto addItem(User user, AddCartItemRequest request) {
        Cart cart = getOrCreateCart(user);
        Product product = productService.findProduct(request.getProductId());

        if (!product.isActive()) {
            throw new BadRequestException("Ce produit n'est plus disponible");
        }

        CartItem existing = cart.getItems().stream()
                .filter(i -> i.getProduct().getId().equals(product.getId()))
                .findFirst()
                .orElse(null);

        int newQuantity = request.getQuantity();
        if (existing != null) {
            newQuantity = existing.getQuantity() + request.getQuantity();
        }

        if (newQuantity > product.getStock()) {
            throw new BadRequestException("Stock insuffisant. Disponible: " + product.getStock());
        }

        if (existing != null) {
            existing.setQuantity(newQuantity);
        } else {
            CartItem item = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(request.getQuantity())
                    .build();
            cart.getItems().add(item);
        }

        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDto updateItem(User user, Long itemId, UpdateCartItemRequest request) {
        Cart cart = getOrCreateCart(user);
        CartItem item = findCartItem(cart, itemId);

        if (request.getQuantity() > item.getProduct().getStock()) {
            throw new BadRequestException("Stock insuffisant. Disponible: " + item.getProduct().getStock());
        }

        item.setQuantity(request.getQuantity());
        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public CartDto removeItem(User user, Long itemId) {
        Cart cart = getOrCreateCart(user);
        CartItem item = findCartItem(cart, itemId);
        cart.getItems().remove(item);
        cartItemRepository.delete(item);
        return toCartDto(cart);
    }

    @Transactional
    public CartDto clearCart(User user) {
        Cart cart = getOrCreateCart(user);
        cart.getItems().clear();
        cartRepository.save(cart);
        return toCartDto(cart);
    }

    @Transactional
    public Cart getOrCreateCart(User user) {
        return cartRepository.findByUser(user).orElseGet(() -> {
            Cart cart = Cart.builder().user(user).items(new ArrayList<>()).build();
            return cartRepository.save(cart);
        });
    }

    private CartItem findCartItem(Cart cart, Long itemId) {
        return cart.getItems().stream()
                .filter(i -> i.getId().equals(itemId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Article du panier non trouvé"));
    }

    private CartDto toCartDto(Cart cart) {
        var items = cart.getItems().stream().map(EntityMapper::toCartItemDto).toList();
        BigDecimal subtotal = items.stream()
                .map(CartItemDto::getSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int itemCount = items.stream().mapToInt(CartItemDto::getQuantity).sum();
        BigDecimal total = subtotal.add(items.isEmpty() ? BigDecimal.ZERO : shippingCost);

        return CartDto.builder()
                .id(cart.getId())
                .items(items)
                .subtotal(subtotal)
                .shippingCost(items.isEmpty() ? BigDecimal.ZERO : shippingCost)
                .total(total)
                .itemCount(itemCount)
                .build();
    }
}
