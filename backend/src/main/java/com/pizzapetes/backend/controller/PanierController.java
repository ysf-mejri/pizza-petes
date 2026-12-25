
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.AjouterAuPanierRequest;
import com.pizzapetes.backend.dto.ArticlePanierResponse;
import com.pizzapetes.backend.entity.ArticlePanier;
import com.pizzapetes.backend.service.PanierService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/panier")
public class PanierController {

    private final PanierService panierService;

    public PanierController(PanierService panierService) {
        this.panierService = panierService;
    }

    // Ajouter une pizza
    @PostMapping("/ajouter")
    public ResponseEntity<?> ajouterAuPanier(
            @RequestBody AjouterAuPanierRequest request,
            Authentication authentication) {

        String email = authentication.getName();

        ArticlePanier article =
                panierService.ajouterAuPanier(email, request);

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Pizza ajoutée au panier avec succès");
        response.put("idArticle", article.getIdArticle());
        response.put("quantite", article.getQuantite());
        response.put("commentaire", article.getCommentaire());

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // Consulter le panier
    @GetMapping
    public ResponseEntity<List<ArticlePanierResponse>> consulterPanier(
            Authentication authentication) {

        String email = authentication.getName();

        List<ArticlePanierResponse> articles =
                panierService.consulterPanier(email);

        return ResponseEntity.ok(articles);
    }

    // Modifier la quantité d'un article
    @PatchMapping("/{idArticle}/quantite")
    public ResponseEntity<?> modifierQuantite(
            @PathVariable Long idArticle,
            @RequestParam int quantite,
            Authentication authentication) {

        String email = authentication.getName();

        ArticlePanier article = panierService.modifierQuantite(
                email,
                idArticle,
                quantite
        );

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Quantité modifiée avec succès.");
        response.put("idArticle", article.getIdArticle());
        response.put("quantite", article.getQuantite());

        return ResponseEntity.ok(response);
    }

    // Supprimer un article
    @DeleteMapping("/{idArticle}")
    public ResponseEntity<?> supprimerArticle(
            @PathVariable Long idArticle,
            Authentication authentication) {

        String email = authentication.getName();

        panierService.supprimerArticle(email, idArticle);

        return ResponseEntity.ok(
                Map.of("message", "Article supprimé du panier avec succès.")
        );
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<Map<String, String>> gererErreurSaisie(
            IllegalArgumentException e) {

        return ResponseEntity.badRequest()
                .body(Map.of("message", e.getMessage()));
    }
}
