package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin(origins = "http://localhost:5173")
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    public UtilisateurController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // Récupérer tous les utilisateurs
    @GetMapping
    public List<Utilisateur> recupererTousLesUtilisateurs() {
        return utilisateurService.recupererTousLesUtilisateurs();
    }

    // Modifier les informations d'un utilisateur (US-16)
    @PutMapping("/{id}")
    public ResponseEntity<Utilisateur> modifierUtilisateur(
            @PathVariable Long id,
            @RequestBody Utilisateur nouvellesInformations) {

        Utilisateur utilisateurModifie =
                utilisateurService.modifierUtilisateur(id, nouvellesInformations);

        return ResponseEntity.ok(utilisateurModifie);
    }

    // Activer ou désactiver un utilisateur (US-17)
    @PatchMapping("/{id}/statut")
    public Utilisateur changerStatut(
            @PathVariable Long id,
            @RequestParam boolean actif) {

        return utilisateurService.changerStatut(id, actif);
    }

    // Supprimer un utilisateur (US-18)
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimerUtilisateur(@PathVariable Long id) {
        utilisateurService.supprimerUtilisateur(id);
        return ResponseEntity.noContent().build();
    }
}