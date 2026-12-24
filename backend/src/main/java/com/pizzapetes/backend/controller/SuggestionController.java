package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.SuggestionResponse;
import com.pizzapetes.backend.dto.SurpriseAcceptanceResponse;
import com.pizzapetes.backend.dto.SurpriseResponse;
import com.pizzapetes.backend.service.CommandeService;
import com.pizzapetes.backend.service.SurprisePizzaService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/client")
public class SuggestionController {

    private final CommandeService commandeService;
    private final SurprisePizzaService surprisePizzaService;

    public SuggestionController(
            CommandeService commandeService,
            SurprisePizzaService surprisePizzaService) {
        this.commandeService = commandeService;
        this.surprisePizzaService = surprisePizzaService;
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<SuggestionResponse>> getSuggestions(
            Authentication authentication) {

        String email = authentication.getName();

        List<SuggestionResponse> suggestions = commandeService
                .getSuggestions(email)
                .stream()
                .map(pizza -> new SuggestionResponse(
                        pizza.getIdPizza(),
                        pizza.getNom(),
                        pizza.getDescription(),
                        pizza.getImageUrl(),
                        pizza.getPrixBase()
                ))
                .toList();

        return ResponseEntity.ok(suggestions);
    }

    @GetMapping("/surprise")
    public ResponseEntity<SurpriseResponse> getDailySurprise(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                surprisePizzaService.getDailySurpriseResponse(email)
        );
    }

    @PostMapping("/surprise/accept")
    public ResponseEntity<SurpriseAcceptanceResponse> acceptSurprise(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                surprisePizzaService.acceptDailySurprise(email)
        );
    }
}