
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.CommandeDetailResponse;
import com.pizzapetes.backend.dto.CommandeResponse;
import com.pizzapetes.backend.service.CommandeService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api/client/commandes")
public class CommandeClientController {

    private final CommandeService commandeService;

    public CommandeClientController(CommandeService commandeService) {
        this.commandeService = commandeService;
    }

    // ==========================================
    // US13 : CONSULTER L'HISTORIQUE DES COMMANDES
    // ==========================================

    @GetMapping("/historique")
    public ResponseEntity<List<CommandeResponse>> historique(
            Principal principal) {

        return ResponseEntity.ok(
                commandeService.historiqueClient(principal.getName())
        );
    }

    // ==========================================
    // US13 : CONSULTER LE DETAIL D'UNE COMMANDE
    // ==========================================

    @GetMapping("/{id}")
    public ResponseEntity<CommandeDetailResponse> detail(
            @PathVariable Long id,
            Principal principal) {

        return ResponseEntity.ok(
                commandeService.getDetailClient(id, principal.getName())
        );
    }
}
