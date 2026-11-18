/*
 * Ce Controller gère les demandes d'inscription des clients.
 * Il reçoit les informations envoyées par le frontend React,
 * les transmet au UtilisateurService et retourne une réponse HTTP
 * indiquant si l'inscription a réussi ou si une erreur est survenue.
 */

package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class InscriptionController {

    private final UtilisateurService utilisateurService;

    // Injection du Service
    public InscriptionController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // Endpoint pour inscrire un nouveau client
    @PostMapping("/register")
    public ResponseEntity<?> inscrire(@RequestBody InscriptionRequest request) {

        try {
            Utilisateur utilisateur = utilisateurService.inscrire(
                request.getNom(),
                request.getPrenom(),
                request.getEmail(),
                request.getPassword()
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Compte créé avec succès.");

        } catch (IllegalArgumentException e) {

            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    // Structure des données reçues depuis React
    public static class InscriptionRequest {

        private String nom;
        private String prenom;
        private String email;
        private String password;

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
    }
}