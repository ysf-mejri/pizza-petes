
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Role;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.UtilisateurRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public UtilisateurService(
            UtilisateurRepository utilisateurRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.utilisateurRepository = utilisateurRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // US-16 : Lister tous les utilisateurs
    public List<Utilisateur> listerUtilisateurs() {
        return utilisateurRepository.findAll();
    }

    // US-16 : Modifier un utilisateur par ADMIN
    public Utilisateur modifierUtilisateur(
            Long id,
            Utilisateur nouvellesInformations) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable"));

        utilisateur.setNom(nouvellesInformations.getNom());
        utilisateur.setPrenom(nouvellesInformations.getPrenom());
        utilisateur.setEmail(nouvellesInformations.getEmail());
        utilisateur.setTelephone(nouvellesInformations.getTelephone());
        utilisateur.setAdresse(nouvellesInformations.getAdresse());
        utilisateur.setVille(nouvellesInformations.getVille());
        utilisateur.setRole(nouvellesInformations.getRole());
        utilisateur.setActif(nouvellesInformations.isActif());

        return utilisateurRepository.save(utilisateur);
    }

    // Inscription d'un client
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
                    "Tous les champs obligatoires doivent être remplis");
        }

        email = email.trim().toLowerCase();

        if (utilisateurRepository.existsByEmail(email)) {
            throw new IllegalArgumentException(
                    "Cette adresse email existe déjà");
        }

        if (telephone == null || !telephone.matches("^[0-9]{8}$")) {
            throw new IllegalArgumentException(
                    "Le téléphone doit contenir 8 chiffres");
        }

        Utilisateur utilisateur = new Utilisateur();

        utilisateur.setNom(nom.trim());
        utilisateur.setPrenom(prenom.trim());
        utilisateur.setEmail(email);
        utilisateur.setPassword(passwordEncoder.encode(password));
        utilisateur.setAdresse(adresse);
        utilisateur.setVille(ville);
        utilisateur.setTelephone(telephone);
        utilisateur.setRole(Role.CLIENT);
        utilisateur.setActif(true);

        return utilisateurRepository.save(utilisateur);
    }

    // Récupérer le profil par email
    public Utilisateur recupererProfil(String email) {

        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email invalide");
        }

        return utilisateurRepository
                .findByEmail(email.trim().toLowerCase())
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Utilisateur introuvable"));
    }

    // Modifier le profil du client
    public Utilisateur modifierProfil(
            String email,
            String nom,
            String prenom,
            String telephone,
            String adresse,
            String ville) {

        Utilisateur utilisateur = recupererProfil(email);

        if (nom == null || nom.isBlank()
                || prenom == null || prenom.isBlank()) {
            throw new IllegalArgumentException(
                    "Nom et prénom obligatoires");
        }

        if (telephone == null || !telephone.matches("^[0-9]{8}$")) {
            throw new IllegalArgumentException(
                    "Le téléphone doit contenir 8 chiffres");
        }

        utilisateur.setNom(nom.trim());
        utilisateur.setPrenom(prenom.trim());
        utilisateur.setTelephone(telephone);
        utilisateur.setAdresse(adresse);
        utilisateur.setVille(ville);

        return utilisateurRepository.save(utilisateur);
    }

    // Vérifier les identifiants
    public Utilisateur authentifier(String email, String password) {

        if (email == null || email.isBlank()
                || password == null || password.isBlank()) {
            throw new IllegalArgumentException(
                    "Email et mot de passe obligatoires");
        }

        Utilisateur utilisateur = recupererProfil(email);

        if (!utilisateur.isActif()) {
            throw new IllegalArgumentException(
                    "Ce compte est désactivé");
        }

        if (!passwordEncoder.matches(
                password, utilisateur.getPassword())) {
            throw new IllegalArgumentException(
                    "Email ou mot de passe incorrect");
        }

        return utilisateur;
    }

    // Login : générer le JWT
    public String login(String email, String password) {

        Utilisateur utilisateur = authentifier(email, password);

        return jwtService.generateToken(utilisateur.getEmail());
    }
}
