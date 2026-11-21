
/*
 * Cette classe contient la logique métier de l'inscription.
 *
 * Elle vérifie les informations saisies par l'utilisateur,
 * contrôle si l'email existe déjà, sécurise le mot de passe
 * avec un hachage, attribue le rôle CLIENT et active le compte.
 *
 * Enfin, elle enregistre le nouvel utilisateur dans PostgreSQL
 * à travers le Repository.
 */

package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Role;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.UtilisateurRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UtilisateurService {

    // Repository utilisé pour communiquer avec PostgreSQL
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

    // Méthode permettant d'inscrire un nouvel utilisateur
    public Utilisateur inscrire(
            String nom,
            String prenom,
            String email,
            String password,
            String adresse,
            String ville) {

        // Vérification des champs obligatoires
        // L'adresse et la ville restent facultatives
        if (nom == null || nom.isBlank()
                || prenom == null || prenom.isBlank()
                || email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException(
                "Le nom, le prénom, l'email et le mot de passe sont obligatoires."
            );
        }

        // Nettoyage des espaces et normalisation des informations
        nom = nom.trim();
        prenom = prenom.trim();
        email = email.trim().toLowerCase();

        // Nettoyage de l'adresse si elle est renseignée
        if (adresse != null) {
            adresse = adresse.trim();

            if (adresse.isBlank()) {
                adresse = null;
            }
        }

        // Nettoyage de la ville si elle est renseignée
        if (ville != null) {
            ville = ville.trim();

            if (ville.isBlank()) {
                ville = null;
            }
        }

        // Vérification si l'email existe déjà dans la base
        if (utilisateurRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                "Cet email est déjà utilisé."
            );
        }

        // Création d'un nouvel objet Utilisateur
        Utilisateur utilisateur = new Utilisateur();

        // Affectation des informations personnelles
        utilisateur.setNom(nom);
        utilisateur.setPrenom(prenom);
        utilisateur.setEmail(email);

        // Hachage du mot de passe avant son enregistrement
        utilisateur.setPassword(passwordEncoder.encode(password));

        // Enregistrement de l'adresse et de la ville
        utilisateur.setAdresse(adresse);
        utilisateur.setVille(ville);

        // Attribution automatique du rôle CLIENT
        utilisateur.setRole(Role.CLIENT);

        // Activation automatique du compte
        utilisateur.setActif(true);

        // Enregistrement de l'utilisateur dans PostgreSQL
        return utilisateurRepository.save(utilisateur);
    }
}
