package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.ArticlePanier;
import com.pizzapetes.backend.repository.ArticlePanierRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional
public class PanierArticleService {

    private final ArticlePanierRepository articlePanierRepository;

    public PanierArticleService(ArticlePanierRepository articlePanierRepository) {
        this.articlePanierRepository = articlePanierRepository;
    }

    // Retrouver l'article ET vérifier qu'il appartient au client connecté
    private ArticlePanier trouverArticleDuClient(Long idArticle, String email) {
        ArticlePanier article = articlePanierRepository.findById(idArticle)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Article introuvable"));

        String proprietaire = article.getPanier().getUtilisateur().getEmail();

        if (!proprietaire.equals(email)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Cet article n'appartient pas à votre panier");
        }

        return article;
    }

    // ST-10.2 : modifier la quantité
    public ArticlePanier modifierQuantite(Long idArticle, String email, int quantite) {
        if (quantite <= 0) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "La quantité doit être supérieure à 0");
        }

        ArticlePanier article = trouverArticleDuClient(idArticle, email);
        article.setQuantite(quantite);
        return articlePanierRepository.save(article);
    }

    // ST-10.3 : supprimer un article
    public void supprimer(Long idArticle, String email) {
        ArticlePanier article = trouverArticleDuClient(idArticle, email);
        article.getPanier().getArticles().remove(article);
        articlePanierRepository.delete(article);
    }
}