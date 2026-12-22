package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.ArticlePanier;
import com.pizzapetes.backend.entity.Panier;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ArticlePanierRepository
        extends JpaRepository<ArticlePanier, Long> {

    @EntityGraph(attributePaths = {"garnitures"})
    List<ArticlePanier> findByPanier(Panier panier);
}