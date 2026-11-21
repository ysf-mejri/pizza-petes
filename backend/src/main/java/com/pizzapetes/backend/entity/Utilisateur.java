
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "utilisateurs")
public class Utilisateur {

    // Identifiant unique de l'utilisateur (clé primaire)
    // On conserve le nom "id" déjà présent dans PostgreSQL
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long idUtilisateur;

    // Nom de l'utilisateur
    @Column(nullable = false)
    private String nom;

    // Prénom de l'utilisateur
    @Column(nullable = false)
    private String prenom;

    // Adresse email : elle doit être unique
    @Column(nullable = false, unique = true)
    private String email;

    // Mot de passe haché avant son enregistrement
    @Column(nullable = false)
    private String password;

    // Rôle de l'utilisateur : CLIENT ou ADMIN
    // EnumType.STRING enregistre le nom du rôle dans PostgreSQL
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // Indique si le compte est actif
    // Un nouveau compte est actif par défaut
    @Column(nullable = false)
    private boolean actif = true;

    // Adresse de l'utilisateur (facultative)
    @Column(nullable = true)
    private String adresse;

    // Ville de l'utilisateur (facultative)
    @Column(nullable = true)
    private String ville;

    // Constructeur vide obligatoire pour JPA
    public Utilisateur() {
    }

    // Retourne l'identifiant de l'utilisateur
    public Long getIdUtilisateur() {
        return idUtilisateur;
    }

    // Retourne le nom
    public String getNom() {
        return nom;
    }

    // Modifie le nom
    public void setNom(String nom) {
        this.nom = nom;
    }

    // Retourne le prénom
    public String getPrenom() {
        return prenom;
    }

    // Modifie le prénom
    public void setPrenom(String prenom) {
        this.prenom = prenom;
    }

    // Retourne l'adresse email
    public String getEmail() {
        return email;
    }

    // Modifie l'adresse email
    public void setEmail(String email) {
        this.email = email;
    }

    // Retourne le mot de passe
    public String getPassword() {
        return password;
    }

    // Modifie le mot de passe
    public void setPassword(String password) {
        this.password = password;
    }

    // Retourne le rôle
    public Role getRole() {
        return role;
    }

    // Modifie le rôle
    public void setRole(Role role) {
        this.role = role;
    }

    // Vérifie si le compte est actif
    public boolean isActif() {
        return actif;
    }

    // Modifie l'état du compte
    public void setActif(boolean actif) {
        this.actif = actif;
    }

    // Retourne l'adresse
    public String getAdresse() {
        return adresse;
    }

    // Modifie l'adresse
    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }

    // Retourne la ville
    public String getVille() {
        return ville;
    }

    // Modifie la ville
    public void setVille(String ville) {
        this.ville = ville;
    }
}
