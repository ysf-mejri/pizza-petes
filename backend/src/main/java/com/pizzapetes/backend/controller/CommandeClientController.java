
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.CommandeDetailResponse;
import com.pizzapetes.backend.dto.CommandeResponse;
import com.pizzapetes.backend.service.CommandeService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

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
    // US14 : ANNULER UNE COMMANDE (CLIENT)
    // ==========================================

    @PutMapping("/api/client/commandes/{id}/annuler")
    public ResponseEntity<Void> annulerCommande(
            @PathVariable Long id,
            Principal principal) {

        commandeService.annulerCommandeClient(id, principal.getName());

        return ResponseEntity.ok().build();
    }
}
