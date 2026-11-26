
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Role;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.UtilisateurRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UtilisateurService {

    // Repository pour communiquer avec PostgreSQL
    private final UtilisateurRepository utilisateurRepository;

    // Outil de hachage des mots de passe
    private final PasswordEncoder passwordEncoder;

    // Service de génération des tokens JWT
    private final JwtService jwtService;

    // Constructeur avec injection des dépendances
    public UtilisateurService(
            UtilisateurRepository utilisateurRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // ==========================================
    // INSCRIPTION D'UN NOUVEL UTILISATEUR
    // ==========================================

    public Utilisateur inscrire(
            String nom,
            String prenom,
            String email,
            String password,
            String adresse,
            String ville,
            String telephone) {

        // Vérification des champs obligatoires
        if (nom == null || nom.isBlank()
                || prenom == null || prenom.isBlank()
                || email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException(
                    "Le nom, le prénom, l'email et le mot de passe sont obligatoires."
            );
        }

        // Nettoyage des informations
        nom = nom.trim();
        prenom = prenom.trim();
        email = email.trim().toLowerCase();

        // Nettoyage de l'adresse
        if (adresse != null) {
            adresse = adresse.trim();

            if (adresse.isBlank()) {
                adresse = null;
            }
        }

        // Nettoyage de la ville
        if (ville != null) {
            ville = ville.trim();

            if (ville.isBlank()) {
                ville = null;
            }
        }

        // Nettoyage du téléphone
        if (telephone != null) {
            telephone = telephone.trim();

            if (telephone.isBlank()) {
                telephone = null;
            }
        }

        // Vérification de l'existence de l'email
        if (utilisateurRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Cet email est déjà utilisé."
            );
        }

        // Création de l'utilisateur
        Utilisateur utilisateur = new Utilisateur();

        // Affectation des informations personnelles
        utilisateur.setNom(nom);
        utilisateur.setPrenom(prenom);
        utilisateur.setEmail(email);
        utilisateur.setAdresse(adresse);
        utilisateur.setVille(ville);
        utilisateur.setTelephone(telephone);

        // Hachage du mot de passe
        utilisateur.setPassword(
                passwordEncoder.encode(password)
        );

        // Attribution du rôle CLIENT
        utilisateur.setRole(Role.CLIENT);

        // Activation du compte
        utilisateur.setActif(true);

        // Enregistrement dans PostgreSQL
        return utilisateurRepository.save(utilisateur);
    }

    // ==========================================
    // AUTHENTIFICATION
    // ==========================================

    public Utilisateur authentifier(String email, String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException(
                    "L'email et le mot de passe sont obligatoires."
            );
        }

        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException(
                        "Email ou mot de passe incorrect."
                ));

        if (!utilisateur.isActif()) {
            throw new IllegalArgumentException(
                    "Ce compte est désactivé."
            );
        }

        if (!passwordEncoder.matches(
                password, utilisateur.getPassword())) {

            throw new IllegalArgumentException(
                    "Email ou mot de passe incorrect."
            );
        }

        return utilisateur;
    }

    // ==========================================
    // GENERATION DU TOKEN JWT (US-02)
    // ==========================================

    public String login(String email, String password) {
        Utilisateur utilisateur = authentifier(email, password);
        return jwtService.generateToken(utilisateur.getEmail());
    }
}
