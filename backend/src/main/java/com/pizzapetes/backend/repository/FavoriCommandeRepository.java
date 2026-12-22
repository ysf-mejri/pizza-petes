
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.FavoriCommande;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.entity.Commande;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriCommandeRepository
        extends JpaRepository<FavoriCommande, Long> {

    List<FavoriCommande> findByUtilisateur(Utilisateur utilisateur);

    Optional<FavoriCommande> findByUtilisateurAndCommande(
            Utilisateur utilisateur,
            Commande commande
    );

    boolean existsByUtilisateurAndCommande(
            Utilisateur utilisateur,
            Commande commande
    );

    void deleteByUtilisateurAndCommande(
            Utilisateur utilisateur,
            Commande commande
    );
}
