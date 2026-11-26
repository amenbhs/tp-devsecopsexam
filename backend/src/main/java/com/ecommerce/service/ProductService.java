package com.ecommerce.service;

import com.ecommerce.dto.ProductDto;
import com.ecommerce.dto.ProductRequest;
import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.mapper.EntityMapper;
import com.ecommerce.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryService categoryService;

    public List<ProductDto> getProducts(String search, Long categoryId, BigDecimal minPrice,
                                         BigDecimal maxPrice, String sort, boolean activeOnly) {
        List<Product> products;

        if (search != null && !search.isBlank()) {
            products = categoryId != null
                    ? productRepository.searchActiveByCategory(search.trim(), categoryId)
                    : productRepository.searchActive(search.trim());
        } else if (categoryId != null) {
            products = productRepository.findByActiveTrueAndCategoryId(categoryId);
        } else if (activeOnly) {
            products = productRepository.findByActiveTrue();
        } else {
            products = productRepository.findAll();
        }

        if (minPrice != null) {
            products = products.stream()
                    .filter(p -> p.getEffectivePrice().compareTo(minPrice) >= 0)
                    .toList();
        }
        if (maxPrice != null) {
            products = products.stream()
                    .filter(p -> p.getEffectivePrice().compareTo(maxPrice) <= 0)
                    .toList();
        }

        products = sortProducts(products, sort);

        return products.stream().map(EntityMapper::toProductDto).toList();
    }

    public ProductDto getById(Long id) {
        return EntityMapper.toProductDto(findProduct(id));
    }

    public List<ProductDto> getPopular() {
        return productRepository.findTop8ByActiveTrueOrderBySalesCountDesc()
                .stream().map(EntityMapper::toProductDto).toList();
    }

    public List<ProductDto> getNewProducts() {
        return productRepository.findTop8ByActiveTrueOrderByCreatedAtDesc()
                .stream().map(EntityMapper::toProductDto).toList();
    }

    public List<ProductDto> getLowStock(int threshold) {
        return productRepository.findByActiveTrueAndStockLessThanEqual(threshold)
                .stream().map(EntityMapper::toProductDto).toList();
    }

    @Transactional
    public ProductDto create(ProductRequest request) {
        Category category = categoryService.findCategory(request.getCategoryId());
        Product product = buildProductFromRequest(new Product(), request, category);
        return EntityMapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto update(Long id, ProductRequest request) {
        Product product = findProduct(id);
        Category category = categoryService.findCategory(request.getCategoryId());
        buildProductFromRequest(product, request, category);
        return EntityMapper.toProductDto(productRepository.save(product));
    }

    @Transactional
    public void delete(Long id) {
        Product product = findProduct(id);
        productRepository.delete(product);
    }

    public Product findProduct(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Produit non trouvé"));
    }

    private Product buildProductFromRequest(Product product, ProductRequest request, Category category) {
        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setDiscountPrice(request.getDiscountPrice());
        product.setStock(request.getStock());
        product.setReference(request.getReference());
        product.setImage(request.getImage());
        product.setActive(request.isActive());
        product.setCategory(category);
        return product;
    }

    private List<Product> sortProducts(List<Product> products, String sort) {
        if (sort == null || sort.isBlank()) {
            return products;
        }
        return switch (sort.toLowerCase()) {
            case "price_asc" -> products.stream()
                    .sorted(Comparator.comparing(Product::getEffectivePrice))
                    .toList();
            case "price_desc" -> products.stream()
                    .sorted(Comparator.comparing(Product::getEffectivePrice).reversed())
                    .toList();
            case "newest" -> products.stream()
                    .sorted(Comparator.comparing(Product::getCreatedAt).reversed())
                    .toList();
            case "popular" -> products.stream()
                    .sorted(Comparator.comparing(Product::getSalesCount).reversed())
                    .toList();
            default -> products;
        };
    }
}
