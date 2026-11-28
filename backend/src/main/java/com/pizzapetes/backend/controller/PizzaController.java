package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.PizzaRequest;                      // NOUVEAU
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.PizzaService;
import jakarta.validation.Valid;                                     // NOUVEAU
import org.springframework.http.HttpStatus;                          // NOUVEAU
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;          // NOUVEAU
import org.springframework.web.bind.annotation.RequestBody;          // NOUVEAU
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin/pizzas")
public class PizzaController {

    private final PizzaService pizzaService;

    public PizzaController(PizzaService pizzaService) {
        this.pizzaService = pizzaService;
    }

    @GetMapping
    public ResponseEntity<List<PizzaResponse>> getCatalogue() {
        return ResponseEntity.ok(pizzaService.getCatalogue());
    }

    // NOUVEAU : ST-23.2
    @PostMapping
    public ResponseEntity<PizzaResponse> ajouter(@Valid @RequestBody PizzaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pizzaService.ajouter(req));
    }
}