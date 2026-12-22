
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.AjouterAuPanierRequest;
import com.pizzapetes.backend.entity.ArticlePanier;
import com.pizzapetes.backend.service.PanierService;
import org.springframework.http.HttpStatus;
import com.pizzapetes.backend.dto.ArticlePanierResponse;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/panier")
public class PanierController {

    private final PanierService panierService;

    public PanierController(PanierService panierService) {
        this.panierService = panierService;
    }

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

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }
    // Consulter le panier du client connecté
@GetMapping
public ResponseEntity<List<ArticlePanierResponse>> consulterPanier(
        Authentication authentication) {

    String email = authentication.getName();

    List<ArticlePanierResponse> articles =
            panierService.consulterPanier(email);

    return ResponseEntity.ok(articles);
}
}
