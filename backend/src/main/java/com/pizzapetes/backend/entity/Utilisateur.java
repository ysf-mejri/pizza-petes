
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "utilisateurs")
public class Utilisateur {

    // Identifiant unique
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long idUtilisateur;

    // Nom
    @Column(nullable = false)
    private String nom;

    // Prénom
    @Column(nullable = false)
    private String prenom;

    // Adresse email
    @Column(nullable = false, unique = true)
    private String email;

    // Mot de passe haché
    @Column(nullable = false)
    private String password;

    // Rôle : CLIENT ou ADMIN
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    // Statut du compte
    @Column(nullable = false)
    private boolean actif = true;

    // Adresse
    @Column(nullable = true)
    private String adresse;

    // Ville
    @Column(nullable = true)
    private String ville;

    // Téléphone (facultatif)
    @Column(name = "telephone", nullable = true, length = 20)
    private String telephone;

    // Constructeur vide obligatoire pour JPA
    public Utilisateur() {
    }

    public Long getIdUtilisateur() {
        return idUtilisateur;
    }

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

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }

    public boolean isActif() {
        return actif;
    }

    public void setActif(boolean actif) {
        this.actif = actif;
    }

    public String getAdresse() {
        return adresse;
    }

    public void setAdresse(String adresse) {
        this.adresse = adresse;
    }

    public String getVille() {
        return ville;
    }

    public void setVille(String ville) {
        this.ville = ville;
    }

    public String getTelephone() {
        return telephone;
    }

    public void setTelephone(String telephone) {
        this.telephone = telephone;
    }
}
