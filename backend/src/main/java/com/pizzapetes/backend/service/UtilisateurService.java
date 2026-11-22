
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

    // Constructeur avec injection des dépendances
    public UtilisateurService(
            UtilisateurRepository utilisateurRepository,
            PasswordEncoder passwordEncoder) {

        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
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
    // RECUPERATION DU PROFIL CLIENT
    // ==========================================

    public Utilisateur recupererProfil(String email) {

        // Vérification de l'email
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                "L'email est obligatoire."
            );
        }

        // Nettoyage de l'email
        email = email.trim().toLowerCase();

        // Recherche de l'utilisateur dans PostgreSQL
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() ->
                    new IllegalArgumentException(
                        "Utilisateur introuvable."
                    )
                );
    }

    // ==========================================
    // MODIFICATION DU PROFIL CLIENT
    // ==========================================

    public Utilisateur modifierProfil(
            String email,
            String nom,
            String prenom,
            String telephone,
            String adresse,
            String ville) {

        // Vérification de l'email
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                "L'email est obligatoire."
            );
        }

        // Récupération du client existant
        Utilisateur utilisateur = recupererProfil(email);

        // Vérification des champs obligatoires
        if (nom == null || nom.isBlank()
                || prenom == null || prenom.isBlank()) {

            throw new IllegalArgumentException(
                "Le nom et le prénom sont obligatoires."
            );
        }

        // Modification du nom et du prénom
        utilisateur.setNom(nom.trim());
        utilisateur.setPrenom(prenom.trim());

        // Modification du téléphone
        utilisateur.setTelephone(
            telephone == null || telephone.isBlank()
                ? null
                : telephone.trim()
        );

        // Modification de l'adresse
        utilisateur.setAdresse(
            adresse == null || adresse.isBlank()
                ? null
                : adresse.trim()
        );

        // Modification de la ville
        utilisateur.setVille(
            ville == null || ville.isBlank()
                ? null
                : ville.trim()
        );

        // Enregistrement des modifications dans PostgreSQL
        return utilisateurRepository.save(utilisateur);
    }
}
