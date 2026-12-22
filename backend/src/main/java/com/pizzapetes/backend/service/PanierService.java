
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.ArticlePanierResponse;
import com.pizzapetes.backend.dto.AjouterAuPanierRequest;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class PanierService {

    private final PanierRepository panierRepository;
    private final ArticlePanierRepository articlePanierRepository;
    private final PizzaRepository pizzaRepository;
    private final TailleRepository tailleRepository;
    private final PateRepository pateRepository;
    private final GarnitureRepository garnitureRepository;
    private final UtilisateurService utilisateurService;

    public PanierService(
            PanierRepository panierRepository,
            ArticlePanierRepository articlePanierRepository,
            PizzaRepository pizzaRepository,
            TailleRepository tailleRepository,
            PateRepository pateRepository,
            GarnitureRepository garnitureRepository,
            UtilisateurService utilisateurService) {

        this.panierRepository = panierRepository;
        this.articlePanierRepository = articlePanierRepository;
        this.pizzaRepository = pizzaRepository;
        this.tailleRepository = tailleRepository;
        this.pateRepository = pateRepository;
        this.garnitureRepository = garnitureRepository;
        this.utilisateurService = utilisateurService;
    }

    // Ajouter une pizza personnalisée au panier
    public ArticlePanier ajouterAuPanier(
            String email,
            AjouterAuPanierRequest request) {

        // 1. Vérifier les informations reçues
        if (request.getIdPizza() == null
                || request.getIdTaille() == null
                || request.getIdPate() == null
                || request.getQuantite() <= 0) {

            throw new IllegalArgumentException(
                    "Les informations de la pizza sont invalides."
            );
        }

        // 2. Récupérer le commentaire
        String commentaire = request.getCommentaire() == null
                ? ""
                : request.getCommentaire().trim();
                System.out.println("COMMENTAIRE REÇU : [" + commentaire + "]");

        if (commentaire.length() > 500) {
            throw new IllegalArgumentException(
                    "Le commentaire ne doit pas dépasser 500 caractères."
            );
        }

        // 3. Récupérer le client connecté
        Utilisateur utilisateur =
                utilisateurService.recupererProfil(email);

        // 4. Récupérer la pizza
        Pizza pizza = pizzaRepository.findById(request.getIdPizza())
                .orElseThrow(() ->
                        new IllegalArgumentException("Pizza introuvable.")
                );

        if (!pizza.isDisponible()) {
            throw new IllegalArgumentException(
                    "Cette pizza n'est pas disponible."
            );
        }

        // 5. Récupérer la taille
        Taille taille = tailleRepository.findById(request.getIdTaille())
                .orElseThrow(() ->
                        new IllegalArgumentException("Taille introuvable.")
                );

        // 6. Récupérer la pâte
        Pate pate = pateRepository.findById(request.getIdPate())
                .orElseThrow(() ->
                        new IllegalArgumentException("Pâte introuvable.")
                );

        // 7. Récupérer les garnitures sélectionnées
        List<Long> garnitureIds = request.getGarnitureIds() == null
                ? List.of()
                : request.getGarnitureIds().stream()
                    .distinct()
                    .toList();

        List<Garniture> garnitures =
                garnitureRepository.findAllById(garnitureIds);

        if (garnitures.size() != garnitureIds.size()) {
            throw new IllegalArgumentException(
                    "Une ou plusieurs garnitures sont introuvables."
            );
        }

        // 8. Vérifier que les garnitures sont disponibles
        for (Garniture garniture : garnitures) {
            if (!garniture.isDisponible()) {
                throw new IllegalArgumentException(
                        "Une garniture sélectionnée est indisponible."
                );
            }
        }

        // 9. Calculer le prix unitaire
        BigDecimal prix = pizza.getPrixBase()
                .add(taille.getSupplement())
                .add(pate.getSupplement());

        for (Garniture garniture : garnitures) {
            prix = prix.add(garniture.getPrix());
        }

        // 10. Récupérer ou créer le panier du client
        Panier panier = panierRepository
                .findByUtilisateur(utilisateur)
                .orElseGet(() -> {
                    Panier nouveauPanier = new Panier();
                    nouveauPanier.setUtilisateur(utilisateur);
                    return panierRepository.save(nouveauPanier);
                });

        Set<Long> nouvellesGarnitures = garnitures.stream()
                .map(Garniture::getIdGarniture)
                .collect(Collectors.toSet());

        // 11. Vérifier si la même personnalisation existe déjà
        List<ArticlePanier> articles =
                articlePanierRepository.findByPanier(panier);

        for (ArticlePanier article : articles) {

            Set<Long> anciennesGarnitures =
                    article.getGarnitures().stream()
                            .map(Garniture::getIdGarniture)
                            .collect(Collectors.toSet());

            boolean memePersonnalisation =
                    article.getPizza().getIdPizza().equals(pizza.getIdPizza())
                    && article.getTaille().getIdTaille().equals(taille.getIdTaille())
                    && article.getPate().getIdPate().equals(pate.getIdPate())
                    && anciennesGarnitures.equals(nouvellesGarnitures)
                    && Objects.equals(
                            article.getCommentaire() == null
                                    ? ""
                                    : article.getCommentaire().trim(),
                            commentaire
                    );

            if (memePersonnalisation) {
                article.setQuantite(
                        article.getQuantite() + request.getQuantite()
                );

                return articlePanierRepository.save(article);
            }
        }

        // 12. Créer un nouvel article
        ArticlePanier nouvelArticle = new ArticlePanier();

        nouvelArticle.setPanier(panier);
        nouvelArticle.setPizza(pizza);
        nouvelArticle.setTaille(taille);
        nouvelArticle.setPate(pate);
        nouvelArticle.setGarnitures(new HashSet<>(garnitures));
        nouvelArticle.setQuantite(request.getQuantite());
        nouvelArticle.setPrixUnitaire(prix);
        nouvelArticle.setCommentaire(commentaire);

        return articlePanierRepository.save(nouvelArticle);
    }

    // Consulter le panier du client connecté
    public List<ArticlePanierResponse> consulterPanier(String email) {

        // 1. Récupérer le client
        Utilisateur utilisateur =
                utilisateurService.recupererProfil(email);

        // 2. Récupérer son panier
        Panier panier = panierRepository
                .findByUtilisateur(utilisateur)
                .orElse(null);

        // Si le client n'a pas encore de panier
        if (panier == null) {
            return List.of();
        }

        // 3. Récupérer les articles
        List<ArticlePanier> articles =
                articlePanierRepository.findByPanier(panier);

        // 4. Transformer les articles en DTO
        List<ArticlePanierResponse> resultat = new ArrayList<>();

        for (ArticlePanier article : articles) {

            BigDecimal sousTotal = article.getPrixUnitaire()
                    .multiply(BigDecimal.valueOf(article.getQuantite()));

            List<String> nomsGarnitures =
                    article.getGarnitures().stream()
                            .map(Garniture::getNom)
                            .toList();

            ArticlePanierResponse dto =
                    new ArticlePanierResponse(
                            article.getIdArticle(),
                            article.getPizza().getNom(),
                            article.getPizza().getImageUrl(),
                            article.getTaille().getNom(),
                            article.getPate().getNom(),
                            nomsGarnitures,
                            article.getQuantite(),
                            article.getPrixUnitaire(),
                            sousTotal,
                            article.getCommentaire()
                    );

            resultat.add(dto);
        }

        return resultat;
    }
}
