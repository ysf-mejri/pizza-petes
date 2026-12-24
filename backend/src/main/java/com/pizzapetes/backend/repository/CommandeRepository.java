
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Commande;
import com.pizzapetes.backend.entity.StatutCommande;
import com.pizzapetes.backend.entity.Utilisateur;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface CommandeRepository extends JpaRepository<Commande, Long> {

    @Query("""
        SELECT c FROM Commande c JOIN c.utilisateur u
        WHERE (:statut IS NULL OR c.statut = :statut)
          AND (
               CAST(:search AS string) IS NULL
               OR LOWER(u.nom) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))
               OR LOWER(u.prenom) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))
               OR LOWER(u.email) LIKE LOWER(CONCAT('%', CAST(:search AS string), '%'))
          )
        ORDER BY c.dateCommande DESC
        """)
    List<Commande> rechercher(
            @Param("statut") StatutCommande statut,
            @Param("search") String search
    );

    // US13 : récupérer l'historique des commandes d'un client
    List<Commande> findByUtilisateur_IdUtilisateurOrderByDateCommandeDesc(
            Long idUtilisateur
    );

    // Vérifier qu'une commande appartient à un utilisateur
    Optional<Commande> findByIdCommandeAndUtilisateur(
            Long idCommande,
            Utilisateur utilisateur
    );

    @Query("""
    SELECT lc.pizza
    FROM LigneCommande lc
    JOIN lc.commande c
    WHERE c.utilisateur.email = :email
      AND c.statut = :statut
    GROUP BY lc.pizza
    ORDER BY SUM(lc.quantite) DESC
    """)
    List<com.pizzapetes.backend.entity.Pizza> findPizzasLesPlusCommandees(
            @Param("email") String email,
            @Param("statut") StatutCommande statut
    );
}
