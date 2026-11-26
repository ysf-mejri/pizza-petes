
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.UtilisateurResponse;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import jakarta.validation.Valid;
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
    public List<UtilisateurResponse> listerUtilisateurs() {
        return utilisateurService.listerUtilisateurs()
                .stream()
                .map(this::convertirEnResponse)
                .toList();
    }

    // Modifier un utilisateur
    @PutMapping("/{id}")
    public UtilisateurResponse modifierUtilisateur(
            @PathVariable Long id,
            @Valid @RequestBody Utilisateur nouvellesInformations) {

        Utilisateur utilisateur =
                utilisateurService.modifierUtilisateur(id, nouvellesInformations);

        return convertirEnResponse(utilisateur);
    }

    // Convertir Entity en DTO
    private UtilisateurResponse convertirEnResponse(Utilisateur utilisateur) {
        return new UtilisateurResponse(
                utilisateur.getIdUtilisateur(),
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getTelephone(),
                utilisateur.getAdresse(),
                utilisateur.getVille(),
                utilisateur.getRole(),
                utilisateur.isActif()
        );
    }
}
