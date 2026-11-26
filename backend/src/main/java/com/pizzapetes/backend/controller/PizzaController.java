
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.PizzaService;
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

    // Supprimer une pizza
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerPizza(@PathVariable Long id) {
        pizzaService.supprimerPizza(id);
        return ResponseEntity.noContent().build();
    }
}
