
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.UtilisateurAdminDTO;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/utilisateurs")
public class AdminUtilisateurController {

    private final UtilisateurService utilisateurService;

    // Injection du service qui gère les opérations sur les utilisateurs
    public AdminUtilisateurController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // Récupérer tous les utilisateurs sans exposer leurs mots de passe
    @GetMapping
    public List<UtilisateurAdminDTO> getAllUtilisateurs() {

        return utilisateurService.getAllUtilisateurs()
                .stream()
                .map(this::convertirEnDTO)
                .toList();
    }

    // Activer ou désactiver un compte utilisateur
    @PatchMapping("/{id}/statut")
    public UtilisateurAdminDTO changerStatut(
            @PathVariable Long id,
            @RequestParam boolean actif) {

        Utilisateur utilisateur =
                utilisateurService.changerStatut(id, actif);

        return convertirEnDTO(utilisateur);
    }

    // Transformer une entité Utilisateur en DTO sécurisé
    private UtilisateurAdminDTO convertirEnDTO(Utilisateur utilisateur) {

        return new UtilisateurAdminDTO(
                utilisateur.getIdUtilisateur(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getRole().name(),
                utilisateur.isActif()
        );
    }
}
