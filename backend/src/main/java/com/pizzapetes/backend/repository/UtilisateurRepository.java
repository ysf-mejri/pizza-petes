/*
 * Cette interface sert à communiquer avec la base de données PostgreSQL
 * pour effectuer des opérations sur les utilisateurs.
 *
 * Elle hérite de JpaRepository, qui fournit automatiquement des méthodes
 * pour enregistrer, rechercher, modifier et supprimer des utilisateurs.
 *
 */


package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {

    boolean existsByEmail(String email);  // Verifie si cet email existe déja dans la base de données,
    //  notamment lors de la création d'un compte,
}