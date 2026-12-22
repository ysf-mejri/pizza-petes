package com.pizzapetes.backend.controller;
import com.pizzapetes.backend.dto.CommandeDetailResponse;
import com.pizzapetes.backend.dto.CommandeResponse;
import com.pizzapetes.backend.dto.CreerCommandeRequest;
import com.pizzapetes.backend.service.CommandeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
public class CommandeClientController {

    private final CommandeService commandeService;

    public CommandeClientController(CommandeService commandeService) {
        this.commandeService = commandeService;
    }

    // ==========================================
    // US13 : CONSULTER L'HISTORIQUE DES COMMANDES
    // ==========================================

    @GetMapping("/api/client/commandes/historique")
    public ResponseEntity<List<CommandeResponse>> historique(
            Principal principal) {

        return ResponseEntity.ok(
                commandeService.historiqueClient(principal.getName())
        );
    }

    // ==========================================
    // US13 : CONSULTER LE DETAIL D'UNE COMMANDE
    // ==========================================

    @GetMapping("/api/client/commandes/{id}")
    public ResponseEntity<CommandeDetailResponse> detail(
            @PathVariable Long id,
            Principal principal) {

        return ResponseEntity.ok(
                commandeService.getDetailClient(id, principal.getName())
        );
    }

    // ==========================================
    // MARYEM : CREER / VALIDER UNE COMMANDE
    // ==========================================

    @PostMapping("/api/commandes")
    public ResponseEntity<Map<String, Object>> creerCommande(
            @RequestBody CreerCommandeRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        Long idCommande = commandeService.creerCommande(email, request);

        return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                        "message", "Commande créée avec succès.",
                        "idCommande", idCommande
                )
        );
    }
}