
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.PizzaRequest;
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.PizzaService;
import jakarta.validation.Valid;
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

    // Afficher le catalogue
    @GetMapping
    public ResponseEntity<List<PizzaResponse>> getCatalogue() {
        return ResponseEntity.ok(pizzaService.getCatalogue());
    }

    // Ajouter une pizza
    @PostMapping
    public ResponseEntity<PizzaResponse> ajouter(
            @Valid @RequestBody PizzaRequest request) {
        return ResponseEntity.ok(pizzaService.ajouter(request));
    }

    // Modifier une pizza
    @PutMapping("/{id}")
    public ResponseEntity<PizzaResponse> modifier(
            @PathVariable Long id,
            @Valid @RequestBody PizzaRequest request) {
        return ResponseEntity.ok(pizzaService.modifier(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        pizzaService.supprimer(id);
        return ResponseEntity.noContent().build();
    }
}
