
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Role;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.UtilisateurRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UtilisateurService {

    // Repository pour communiquer avec PostgreSQL
    private final UtilisateurRepository utilisateurRepository;

    // Outil de hachage des mots de passe
    private final PasswordEncoder passwordEncoder;

    // Service pour gérer les tokens JWT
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

        if (nom == null || nom.isBlank()
                || prenom == null || prenom.isBlank()
                || email == null || email.isBlank()
                || password == null || password.isBlank()) {

            throw new IllegalArgumentException(
                    "Le nom, le prénom, l'email et le mot de passe sont obligatoires."
            );
        }

        nom = nom.trim();
        prenom = prenom.trim();
        email = email.trim().toLowerCase();

        if (adresse != null) {
            adresse = adresse.trim();
            if (adresse.isBlank()) {
                adresse = null;
            }
        }

        if (ville != null) {
            ville = ville.trim();
            if (ville.isBlank()) {
                ville = null;
            }
        }

        if (telephone != null) {
            telephone = telephone.trim();
            if (telephone.isBlank()) {
                telephone = null;
            }
        }

        if (utilisateurRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Cet email est déjà utilisé."
            );
        }

        Utilisateur utilisateur = new Utilisateur();

        utilisateur.setNom(nom);
        utilisateur.setPrenom(prenom);
        utilisateur.setEmail(email);
        utilisateur.setAdresse(adresse);
        utilisateur.setVille(ville);
        utilisateur.setTelephone(telephone);

        // Hachage du mot de passe avant son enregistrement
        utilisateur.setPassword(
                passwordEncoder.encode(password)
        );

        utilisateur.setRole(Role.CLIENT);
        utilisateur.setActif(true);

        return utilisateurRepository.save(utilisateur);
    }

    // ==========================================
    // RECUPERATION DU PROFIL CLIENT
    // ==========================================

    public Utilisateur recupererProfil(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "L'email est obligatoire."
            );
        }

        email = email.trim().toLowerCase();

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

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException(
                    "L'email est obligatoire."
            );
        }

        Utilisateur utilisateur = recupererProfil(email);

        if (nom == null || nom.isBlank()
                || prenom == null || prenom.isBlank()) {

            throw new IllegalArgumentException(
                    "Le nom et le prénom sont obligatoires."
            );
        }

        utilisateur.setNom(nom.trim());
        utilisateur.setPrenom(prenom.trim());

        utilisateur.setTelephone(
                telephone == null || telephone.isBlank()
                        ? null
                        : telephone.trim()
        );

        utilisateur.setAdresse(
                adresse == null || adresse.isBlank()
                        ? null
                        : adresse.trim()
        );

        utilisateur.setVille(
                ville == null || ville.isBlank()
                        ? null
                        : ville.trim()
        );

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
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Email ou mot de passe incorrect."
                        )
                );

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
    // GENERATION DU TOKEN JWT
    // ==========================================

    public String login(String email, String password) {

        Utilisateur utilisateur = authentifier(email, password);

        return jwtService.generateToken(utilisateur.getEmail());
    }

    // ==========================================
    // RECUPERATION DE TOUS LES UTILISATEURS
    // ==========================================

    public List<Utilisateur> recupererTousLesUtilisateurs() {
        return utilisateurRepository.findAll();
    }
    // ==========================================
    // MODIFICATION D'UN UTILISATEUR (US-16)
    // ==========================================

    public Utilisateur modifierUtilisateur(
            Long id,
            Utilisateur nouvellesInformations) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Utilisateur introuvable."
                        )
                );

        String nouvelEmail = nouvellesInformations.getEmail();

        if (nouvelEmail == null || nouvelEmail.isBlank()) {
            throw new IllegalArgumentException("L'email est obligatoire.");
        }

        nouvelEmail = nouvelEmail.trim().toLowerCase();

        // Vérifier si l'email est déjà utilisé par un autre utilisateur
        if (!utilisateur.getEmail().equalsIgnoreCase(nouvelEmail)
                && utilisateurRepository.existsByEmail(nouvelEmail)) {
            throw new IllegalArgumentException("Cet email est déjà utilisé.");
        }

        utilisateur.setNom(nouvellesInformations.getNom().trim());
        utilisateur.setPrenom(nouvellesInformations.getPrenom().trim());
        utilisateur.setEmail(nouvelEmail);
        utilisateur.setTelephone(nouvellesInformations.getTelephone());
        utilisateur.setAdresse(nouvellesInformations.getAdresse());
        utilisateur.setVille(nouvellesInformations.getVille());
        utilisateur.setRole(nouvellesInformations.getRole());
        utilisateur.setActif(nouvellesInformations.isActif());

        // On ne modifie pas le mot de passe
        return utilisateurRepository.save(utilisateur);
    }

    // ==========================================
    // SUPPRESSION D'UN UTILISATEUR (US-18)
    // ==========================================

    public void supprimerUtilisateur(Long id) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Utilisateur introuvable."
                        )
                );

        utilisateurRepository.delete(utilisateur);
    }

    // ==========================================
    // ACTIVATION / DESACTIVATION (US-17)
    // ==========================================

    public Utilisateur changerStatut(Long id, boolean actif) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Utilisateur introuvable."
                        )
                );

        utilisateur.setActif(actif);

        return utilisateurRepository.save(utilisateur);
    }
}
