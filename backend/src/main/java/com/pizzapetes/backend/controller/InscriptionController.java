
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.service.UtilisateurService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175"
})
public class InscriptionController {

    // Service responsable de la gestion des utilisateurs
    private final UtilisateurService utilisateurService;

    // Injection du service
    public InscriptionController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // ==========================================
    // INSCRIPTION D'UN NOUVEL UTILISATEUR
    // ==========================================

    @PostMapping("/register")
    public ResponseEntity<?> inscrire(@RequestBody InscriptionRequest request) {

        try {
            utilisateurService.inscrire(
                    request.getNom(),
                    request.getPrenom(),
                    request.getEmail(),
                    request.getPassword(),
                    request.getAdresse(),
                    request.getVille(),
                    request.getTelephone()
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Compte créé avec succès.");

        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // ==========================================
    // DONNEES RECUES POUR L'INSCRIPTION
    // ==========================================

    public static class InscriptionRequest {

        private String nom;
        private String prenom;
        private String email;
        private String password;
        private String adresse;
        private String ville;
        private String telephone;

        public String getNom() {
            return nom;
        }

        public void setNom(String nom) {
            this.nom = nom;
        }

        public String getPrenom() {
            return prenom;
        }

        public void setPrenom(String prenom) {
            this.prenom = prenom;
        }

        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        public String getAdresse() {
            return adresse;
        }

        public void setAdresse(String adresse) {
            this.adresse = adresse;
        }

        public String getVille() {
            return ville;
        }

        public void setVille(String ville) {
            this.ville = ville;
        }

        public String getTelephone() {
            return telephone;
        }

        public void setTelephone(String telephone) {
            this.telephone = telephone;
        }
    }
}
