
/*
 * Ce Controller gère les demandes d'inscription des clients.
 *
 * Il reçoit les informations envoyées par le frontend React,
 * les transmet au UtilisateurService et retourne une réponse HTTP
 * indiquant si l'inscription a réussi ou si une erreur est survenue.
 */

package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.service.UtilisateurService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class InscriptionController {

    // Service responsable du traitement de l'inscription
    private final UtilisateurService utilisateurService;

    // Injection du service par le constructeur
    public InscriptionController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    // Endpoint appelé par React pour inscrire un nouvel utilisateur
    @PostMapping("/register")
    public ResponseEntity<?> inscrire(@RequestBody InscriptionRequest request) {

        try {

            // Transmission des informations reçues au service
            utilisateurService.inscrire(
                request.getNom(),
                request.getPrenom(),
                request.getEmail(),
                request.getPassword(),
                request.getAdresse(),
                request.getVille()
            );

            // Retourne le statut HTTP 201 si l'inscription réussit
            return ResponseEntity.status(HttpStatus.CREATED)
                    .body("Compte créé avec succès.");

        } catch (IllegalArgumentException e) {

            // Retourne une erreur HTTP 400 avec le message correspondant
            return ResponseEntity.badRequest().body(e.getMessage());
        }
    }

    /*
     * Classe représentant les données reçues depuis React.
     * Les noms des attributs correspondent aux propriétés JSON.
     */
    public static class InscriptionRequest {

        private String nom;
        private String prenom;
        private String email;
        private String password;
        private String adresse;
        private String ville;

        // Getter et Setter du nom
        public String getNom() {
            return nom;
        }

        public void setNom(String nom) {
            this.nom = nom;
        }

        // Getter et Setter du prénom
        public String getPrenom() {
            return prenom;
        }

        public void setPrenom(String prenom) {
            this.prenom = prenom;
        }

        // Getter et Setter de l'email
        public String getEmail() {
            return email;
        }

        public void setEmail(String email) {
            this.email = email;
        }

        // Getter et Setter du mot de passe
        public String getPassword() {
            return password;
        }

        public void setPassword(String password) {
            this.password = password;
        }

        // Getter et Setter de l'adresse
        public String getAdresse() {
            return adresse;
        }

        public void setAdresse(String adresse) {
            this.adresse = adresse;
        }

        // Getter et Setter de la ville
        public String getVille() {
            return ville;
        }

        public void setVille(String ville) {
            this.ville = ville;
        }
    }
}
