/*
 * Cette classe contient la logique métier de l'inscription.
 *
 * Elle vérifie les informations saisies par l'utilisateur,
 * contrôle si l'email existe déjà, sécurise le mot de passe
 * avec un hachage, attribue le rôle CLIENT et enregistre
 * le nouvel utilisateur via le Repository dans PostgreSQL.
 */
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Role;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.UtilisateurRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UtilisateurService {

    // Repository utilisé pour communiquer avec la base de données
    private final UtilisateurRepository utilisateurRepository;

    // Outil utilisé pour sécuriser les mots de passe
    private final PasswordEncoder passwordEncoder;

    // Constructeur : Spring injecte automatiquement les dépendances
    public UtilisateurService(
            UtilisateurRepository utilisateurRepository,
            PasswordEncoder passwordEncoder) {

        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Méthode permettant d'inscrire un nouveau client
    public Utilisateur inscrire(String nom, String prenom, String email, String password) {

        // Vérifier que les champs ne sont pas vides
        if (nom == null || nom.isBlank()
                || prenom == null || prenom.isBlank()
                || email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException("Tous les champs sont obligatoires.");
        }

        // Nettoyer les espaces et normaliser l'email
        nom = nom.trim();
        prenom = prenom.trim();
        email = email.trim().toLowerCase();

        // Vérifier si l'email existe déjà
        if (utilisateurRepository.existsByEmail(email)) {
            throw new IllegalArgumentException("Cet email est déjà utilisé.");
        }

        // Création du nouvel utilisateur
        Utilisateur utilisateur = new Utilisateur();

        utilisateur.setNom(nom);
        utilisateur.setPrenom(prenom);
        utilisateur.setEmail(email);

        // Hachage du mot de passe avant son stockage
        utilisateur.setPassword(passwordEncoder.encode(password));

        // Attribution automatique du rôle CLIENT
        utilisateur.setRole(Role.CLIENT);

        // Enregistrement dans PostgreSQL
        return utilisateurRepository.save(utilisateur);
    }
}