
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.PizzaRequest;
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.PizzaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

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

    @PostMapping
    public ResponseEntity<PizzaResponse> ajouter(
            @Valid @RequestBody PizzaRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(pizzaService.ajouter(req));
    }

    // Récupérer une pizza par son identifiant
    @GetMapping("/{id}")
    public ResponseEntity<PizzaResponse> getPizza(@PathVariable Long id) {
        return ResponseEntity.ok(pizzaService.getPizza(id));
    }

    // Modifier une pizza
    @PutMapping("/{id}")
    public ResponseEntity<PizzaResponse> modifier(
            @PathVariable Long id,
            @Valid @RequestBody PizzaRequest req) {
        return ResponseEntity.ok(pizzaService.modifier(id, req));
    }
}
