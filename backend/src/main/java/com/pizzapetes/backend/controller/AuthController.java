
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.service.UtilisateurService;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
        "http://localhost:5173",
        "http://localhost:5174",
        "http://localhost:5175",
        "http://localhost:5176"
})
public class AuthController {

    private final UtilisateurService utilisateurService;

    public AuthController(UtilisateurService utilisateurService) {
        this.utilisateurService = utilisateurService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> request) {

        String email = request.get("email");
        String password = request.get("password");

        try {
            // Générer le token après vérification des identifiants
            String token = utilisateurService.login(email, password);

            // Récupérer les informations de l'utilisateur
            Utilisateur utilisateur = utilisateurService.recupererProfil(email);

            // Retourner le token et le rôle
            return ResponseEntity.ok(Map.of(
                    "token", token,
                    "role", utilisateur.getRole().name()
            ));

        } catch (Exception e) {
            return ResponseEntity.status(401).body(
                    Map.of("error", "Email ou mot de passe incorrect.")
            );
        }
    }
}
