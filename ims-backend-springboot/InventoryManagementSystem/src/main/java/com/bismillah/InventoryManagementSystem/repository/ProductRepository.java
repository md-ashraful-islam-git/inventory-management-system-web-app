package com.bismillah.InventoryManagementSystem.repository;

import com.bismillah.InventoryManagementSystem.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {


    @Query("SELECT p FROM Product p WHERE " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :term, '%')) OR " +
           "LOWER(p.sku)  LIKE LOWER(CONCAT('%', :term, '%')) " +
           "ORDER BY p.id ASC")
    List<Product> findByNameContainingIgnoreCaseOrSkuContainingIgnoreCase(
            @Param("term") String name, @Param("term") String sku);

    long countByStockQuantityLessThan(int threshold);
    long countByCategoryId(Long categoryId);


    @Query("SELECT COALESCE(SUM(p.stockQuantity), 0) FROM Product p")
    Long sumAllStockQuantity();


    List<Product> findAllByOrderByIdAsc();
}
