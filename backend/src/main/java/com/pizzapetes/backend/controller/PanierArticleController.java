package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.ModifierQuantiteRequest;
import com.pizzapetes.backend.entity.ArticlePanier;
import com.pizzapetes.backend.service.PanierArticleService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/panier/articles")
public class PanierArticleController {

    private final PanierArticleService service;

    public PanierArticleController(PanierArticleService service) {
        this.service = service;
    }

    // Modifier la quantité d'un article
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> modifierQuantite(
            @PathVariable Long id,
            @RequestBody ModifierQuantiteRequest request,
            Authentication authentication) {

        ArticlePanier article = service.modifierQuantite(
                id, authentication.getName(), request.quantite());

        return ResponseEntity.ok(Map.of(
                "idArticle", article.getIdArticle(),
                "quantite", article.getQuantite()));
    }

    // Supprimer un article du panier
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(
            @PathVariable Long id,
            Authentication authentication) {

        service.supprimer(id, authentication.getName());
        return ResponseEntity.noContent().build();
    }
}