
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Pizza;
import com.pizzapetes.backend.entity.SurprisePizza;
import com.pizzapetes.backend.service.CommandeService;
import com.pizzapetes.backend.service.SurprisePizzaService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.pizzapetes.backend.dto.SurpriseAcceptanceResponse;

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
    public ResponseEntity<List<Pizza>> getSuggestions(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                commandeService.getSuggestions(email)
        );
    }

    @GetMapping("/surprise")
    public ResponseEntity<SurprisePizza> getDailySurprise(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                surprisePizzaService.getDailySurprise(email)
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
