
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import java.security.Principal;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
    "http://localhost:5173",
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
    // RECUPERATION DU PROFIL CLIENT CONNECTE
    // ==========================================

    @GetMapping("/profil")
    public ResponseEntity<?> recupererProfil(Principal principal) {

        try {
            // Récupération de l'email du client authentifié
            String email = principal.getName();

            Utilisateur utilisateur =
                    utilisateurService.recupererProfil(email);

            // Réponse contenant uniquement les informations personnelles
            ProfilResponse profil = new ProfilResponse(
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getTelephone(),
                utilisateur.getAdresse(),
                utilisateur.getVille()
            );

            return ResponseEntity.ok(profil);

        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(e.getMessage());
        }
    }

    // ==========================================
    // MODIFICATION DU PROFIL CLIENT CONNECTE
    // ==========================================

    @PutMapping("/profil")
    public ResponseEntity<?> modifierProfil(
            @RequestBody ModificationProfilRequest request,
            Principal principal) {

        try {
            // L'email provient de l'identité authentifiée
            String email = principal.getName();

            // Transmission des nouvelles informations au service
            Utilisateur utilisateur = utilisateurService.modifierProfil(
                email,
                request.getNom(),
                request.getPrenom(),
                request.getTelephone(),
                request.getAdresse(),
                request.getVille()
            );

            // Retourner les informations mises à jour
            ProfilResponse profil = new ProfilResponse(
                utilisateur.getNom(),
                utilisateur.getPrenom(),
                utilisateur.getEmail(),
                utilisateur.getTelephone(),
                utilisateur.getAdresse(),
                utilisateur.getVille()
            );

            return ResponseEntity.ok(profil);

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

    // ==========================================
    // DONNEES RECUES POUR LA MODIFICATION
    // ==========================================

    public static class ModificationProfilRequest {

        private String nom;
        private String prenom;
        private String telephone;
        private String adresse;
        private String ville;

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

        public String getTelephone() {
            return telephone;
        }

        public void setTelephone(String telephone) {
            this.telephone = telephone;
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
    }

    // ==========================================
    // REPONSE ENVOYEE AU FRONTEND POUR LE PROFIL
    // ==========================================

    public static class ProfilResponse {

        private String nom;
        private String prenom;
        private String email;
        private String telephone;
        private String adresse;
        private String ville;

        public ProfilResponse(
                String nom,
                String prenom,
                String email,
                String telephone,
                String adresse,
                String ville) {

            this.nom = nom;
            this.prenom = prenom;
            this.email = email;
            this.telephone = telephone;
            this.adresse = adresse;
            this.ville = ville;
        }

        public String getNom() {
            return nom;
        }

        public String getPrenom() {
            return prenom;
        }

        public String getEmail() {
            return email;
        }

        public String getTelephone() {
            return telephone;
        }

        public String getAdresse() {
            return adresse;
        }

        public String getVille() {
            return ville;
        }
    }
}
