
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.PizzaService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/catalogue")
public class CatalogueController {

    private final PizzaService pizzaService;

    public CatalogueController(PizzaService pizzaService) {
        this.pizzaService = pizzaService;
    }

    // Afficher le catalogue des pizzas pour les clients
    @GetMapping("/pizzas")
    public ResponseEntity<List<PizzaResponse>> getCatalogue() {
        return ResponseEntity.ok(pizzaService.getCatalogueClient());
    }
}
