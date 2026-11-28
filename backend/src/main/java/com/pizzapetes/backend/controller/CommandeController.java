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

    // NOUVEAU : ST-21.2
    @PatchMapping("/{id}/annuler")
    public ResponseEntity<CommandeResponse> annuler(@PathVariable Long id) {
        return ResponseEntity.ok(commandeService.annuler(id));
    }
}