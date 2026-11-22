
/*
 * Cette interface permet de communiquer avec la base de données PostgreSQL.
 *
 * Elle hérite de JpaRepository, qui fournit automatiquement
 * les opérations CRUD : enregistrer, rechercher, modifier et supprimer.
 */

package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

// JpaRepository reçoit deux paramètres :
// Utilisateur : l'entité gérée
// Long : le type de son identifiant
public interface UtilisateurRepository extends JpaRepository<Utilisateur, Long> {

    // Vérifie si un utilisateur possède déjà cet email
    boolean existsByEmail(String email);

    // Recherche un utilisateur à partir de son email
    Optional<Utilisateur> findByEmail(String email);
}
