
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.PizzaRequest;
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.PizzaService;
import com.pizzapetes.backend.service.PizzaImageService;

import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;
import java.util.List;

@RestController
public class PizzaController {

    private final PizzaService pizzaService;
    private final PizzaImageService pizzaImageService;

    public PizzaController(
            PizzaService pizzaService,
            PizzaImageService pizzaImageService) {
        this.pizzaService = pizzaService;
        this.pizzaImageService = pizzaImageService;
    }

    // Catalogue client : pizzas disponibles
    @GetMapping("/api/pizzas")
    public ResponseEntity<List<PizzaResponse>> getCatalogueClient() {
        return ResponseEntity.ok(pizzaService.getCatalogueClient());
    }

    // Catalogue administrateur : toutes les pizzas
    @GetMapping("/api/admin/pizzas")
    public ResponseEntity<List<PizzaResponse>> getCatalogueAdmin() {
        return ResponseEntity.ok(pizzaService.getCatalogue());
    }

    // Ajouter une pizza
    @PostMapping("/api/admin/pizzas")
    public ResponseEntity<PizzaResponse> ajouter(
            @Valid @RequestBody PizzaRequest request) {
        return ResponseEntity.ok(pizzaService.ajouter(request));
    }

    // Modifier une pizza
    @PutMapping("/api/admin/pizzas/{id}")
    public ResponseEntity<PizzaResponse> modifier(
            @PathVariable Long id,
            @Valid @RequestBody PizzaRequest request) {
        return ResponseEntity.ok(pizzaService.modifier(id, request));
    }

    // Supprimer une pizza
    @DeleteMapping("/api/admin/pizzas/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable Long id) {
        pizzaService.supprimer(id);
        return ResponseEntity.noContent().build();
    }

    // Ajouter ou remplacer l'image d'une pizza
    @PostMapping("/api/admin/pizzas/{id}/image")
    public ResponseEntity<Map<String, String>> uploadImage(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) {

        String imageUrl = pizzaImageService.uploadImage(id, file);

        return ResponseEntity.ok(Map.of("imageUrl", imageUrl));
    }

    // Supprimer l'image d'une pizza
    @DeleteMapping("/api/admin/pizzas/{id}/image")
    public ResponseEntity<Void> deleteImage(@PathVariable Long id) {
        pizzaImageService.deleteImage(id);
        return ResponseEntity.noContent().build();
    }
}
