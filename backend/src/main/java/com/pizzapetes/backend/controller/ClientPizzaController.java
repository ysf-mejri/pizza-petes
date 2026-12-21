
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.PizzaService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/pizzas")
public class ClientPizzaController {

    private final PizzaService pizzaService;

    public ClientPizzaController(PizzaService pizzaService) {
        this.pizzaService = pizzaService;
    }

    // Consulter les pizzas disponibles côté client
    @GetMapping
    public ResponseEntity<List<PizzaResponse>> getCatalogueClient() {
        return ResponseEntity.ok(
                pizzaService.getCatalogueClient()
        );
    }
}
