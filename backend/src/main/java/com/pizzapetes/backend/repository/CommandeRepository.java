
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Commande;
import com.pizzapetes.backend.entity.Pizza;
import com.pizzapetes.backend.entity.StatutCommande;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CommandeRepository extends JpaRepository<Commande, Long> {

    @Query("""
        SELECT l.pizza
        FROM LigneCommande l
        JOIN l.commande c
        WHERE c.utilisateur.email = :email
          AND c.statut = :statut
        GROUP BY l.pizza
        ORDER BY SUM(l.quantite) DESC
        """)
    List<Pizza> findPizzasLesPlusCommandees(
            @Param("email") String email,
            @Param("statut") StatutCommande statut
    );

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
}
