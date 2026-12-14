
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entity.StatutCommande;
import com.pizzapetes.backend.service.CommandeService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/commandes")
public class CommandeController {

    private final CommandeService commandeService;

    public CommandeController(CommandeService commandeService) {
        this.commandeService = commandeService;
    }

    @GetMapping
    public ResponseEntity<List<CommandeResponse>> lister(
            @RequestParam(required = false) StatutCommande statut,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(commandeService.rechercher(statut, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<CommandeDetailResponse> detail(@PathVariable Long id) {
        return ResponseEntity.ok(commandeService.getDetail(id));
    }

    @PutMapping("/{id}/statut")
    public ResponseEntity<Void> modifierStatut(
            @PathVariable Long id,
            @RequestBody ModifierStatutRequest request) {

        commandeService.modifierStatut(id, request.getStatut());

        return ResponseEntity.ok().build();
    }

    @PutMapping("/{id}/annuler")
    public ResponseEntity<Void> annulerCommande(@PathVariable Long id) {
        commandeService.annulerCommande(id);
        return ResponseEntity.ok().build();
    }
}
