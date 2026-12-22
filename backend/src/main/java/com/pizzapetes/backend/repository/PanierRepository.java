
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Panier;
import com.pizzapetes.backend.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PanierRepository extends JpaRepository<Panier, Long> {

    // Rechercher le panier d'un utilisateur
    Optional<Panier> findByUtilisateur(Utilisateur utilisateur);
}
