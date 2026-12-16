
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Pizza;
import com.pizzapetes.backend.service.CommandeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/client")
public class SuggestionController {

    private final CommandeService commandeService;

    public SuggestionController(CommandeService commandeService) {
        this.commandeService = commandeService;
    }

    @GetMapping("/suggestions")
    public ResponseEntity<List<Pizza>> getSuggestions(
            Authentication authentication) {

        String email = authentication.getName();

        return ResponseEntity.ok(
                commandeService.getSuggestions(email)
        );
    }
}
