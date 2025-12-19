
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.CreerCommandeRequest;
import com.pizzapetes.backend.service.CommandeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/commandes")
public class CommandeClientController {

    private final CommandeService commandeService;

    public CommandeClientController(CommandeService commandeService) {
        this.commandeService = commandeService;
    }

    @PostMapping
    public ResponseEntity<Map<String, Object>> creerCommande(
            @RequestBody CreerCommandeRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        Long idCommande =
                commandeService.creerCommande(email, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Commande créée avec succès.",
                        "idCommande", idCommande
                )
        );
    }
}
