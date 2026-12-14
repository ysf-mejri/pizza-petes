
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import java.security.Principal;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "http://localhost:5174",
    "http://localhost:5175"
})
public class ProfilController {

    private final UtilisateurService utilisateurService;

    public ProfilController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // Récupération du profil de l'utilisateur connecté
    @GetMapping("/profil")
    public ResponseEntity<?> recupererProfil(Principal principal) {

        try {
            String email = principal.getName();

            Utilisateur utilisateur =
                    utilisateurService.recupererProfil(email);

            ProfilResponse profil = new ProfilResponse(
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getTelephone(),
                utilisateur.getAdresse(),
                utilisateur.getVille(),
                utilisateur.getRole().name()
            );

            return ResponseEntity.ok(profil);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // Modification du profil de l'utilisateur connecté
    @PutMapping("/profil")
    public ResponseEntity<?> modifierProfil(
            @RequestBody ModificationProfilRequest request,
            Principal principal) {

        try {
            String email = principal.getName();

            Utilisateur utilisateur = utilisateurService.modifierProfil(
                email,
                request.getNom(),
                request.getPrenom(),
                request.getTelephone(),
                request.getAdresse(),
                request.getVille()
            );

            ProfilResponse profil = new ProfilResponse(
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getTelephone(),
                utilisateur.getAdresse(),
                utilisateur.getVille(),
                utilisateur.getRole().name()
            );

            return ResponseEntity.ok(profil);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Données reçues pour la modification
    public static class ModificationProfilRequest {

        private String nom;
        private String prenom;
        private String telephone;
        private String adresse;
        private String ville;

        public String getNom() { return nom; }
        public void setNom(String nom) { this.nom = nom; }

        public String getPrenom() { return prenom; }
        public void setPrenom(String prenom) { this.prenom = prenom; }

        public String getTelephone() { return telephone; }
        public void setTelephone(String telephone) { this.telephone = telephone; }

        public String getAdresse() { return adresse; }
        public void setAdresse(String adresse) { this.adresse = adresse; }

        public String getVille() { return ville; }
        public void setVille(String ville) { this.ville = ville; }
    }

    // Réponse envoyée au frontend
    public static class ProfilResponse {

        private String nom;
        private String prenom;
        private String email;
        private String telephone;
        private String adresse;
        private String ville;
        private String role;

        public ProfilResponse(
                String nom,
                String prenom,
                String email,
                String telephone,
                String adresse,
                String ville,
                String role) {

            this.nom = nom;
            this.prenom = prenom;
            this.email = email;
            this.telephone = telephone;
            this.adresse = adresse;
            this.ville = ville;
            this.role = role;
        }

        public String getNom() { return nom; }
        public String getPrenom() { return prenom; }
        public String getEmail() { return email; }
        public String getTelephone() { return telephone; }
        public String getAdresse() { return adresse; }
        public String getVille() { return ville; }
        public String getRole() { return role; }
    }
}
