package com.bismillah.InventoryManagementSystem.controller;

import com.bismillah.InventoryManagementSystem.dto.DashboardDTO;
import com.bismillah.InventoryManagementSystem.dto.Response;
import com.bismillah.InventoryManagementSystem.dto.TransactionDTO;
import com.bismillah.InventoryManagementSystem.entity.Transaction;
import com.bismillah.InventoryManagementSystem.enums.TransactionType;
import com.bismillah.InventoryManagementSystem.repository.ProductRepository;
import com.bismillah.InventoryManagementSystem.repository.SupplierRepository;
import com.bismillah.InventoryManagementSystem.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.modelmapper.TypeToken;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.domain.PageRequest;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ProductRepository productRepository;
    private final SupplierRepository supplierRepository;
    private final TransactionRepository transactionRepository;
    private final ModelMapper modelMapper;

    @GetMapping("/stats")
    public ResponseEntity<Response> getDashboardStats() {



        BigDecimal totalRevenue = transactionRepository.sumTotalPriceByType(TransactionType.SALE);
        if (totalRevenue == null) totalRevenue = BigDecimal.ZERO;


        long currentStock = productRepository.findAll().stream()
                .mapToLong(p -> p.getStockQuantity() != null ? p.getStockQuantity() : 0)
                .sum();


        long suppliersCount = supplierRepository.count();


        long lowStockAlerts = productRepository.countByStockQuantityLessThan(5);


        List<Transaction> recentTx = transactionRepository
                .findTop10ByOrderByIdDesc(PageRequest.of(0, 10));
        List<TransactionDTO> recentTxDTOs = modelMapper.map(
                recentTx, new TypeToken<List<TransactionDTO>>() {}.getType());

        DashboardDTO stats = DashboardDTO.builder()
                .totalRevenue(totalRevenue)
                .currentStock(currentStock)
                .suppliersCount(suppliersCount)
                .lowStockAlerts(lowStockAlerts)
                .recentTransactions(recentTxDTOs)
                .build();

        return ResponseEntity.ok(Response.builder()
                .status(200)
                .message("success")
                .dashboard(stats)
                .build());
    }
}
