
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.ArticlePanier;
import com.pizzapetes.backend.entity.Panier;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ArticlePanierRepository extends JpaRepository<ArticlePanier, Long> {

    // Récupérer tous les articles d'un panier
    List<ArticlePanier> findByPanier(Panier panier);
}
