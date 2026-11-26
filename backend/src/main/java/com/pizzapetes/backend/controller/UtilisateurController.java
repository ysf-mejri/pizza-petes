
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;
@RestController
@RequestMapping("/api/utilisateurs")
@CrossOrigin(origins = "http://localhost:5173")
public class UtilisateurController {

    private final UtilisateurService utilisateurService;

    public UtilisateurController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @PutMapping("/{id}")
    public Utilisateur modifierUtilisateur(
            @PathVariable Long id,
            @Valid @RequestBody Utilisateur nouvellesInformations) {

        return utilisateurService.modifierUtilisateur(
                id, nouvellesInformations
        );
    }
}
