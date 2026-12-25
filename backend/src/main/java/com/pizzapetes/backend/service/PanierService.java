
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.ArticlePanierResponse;
import com.pizzapetes.backend.dto.AjouterAuPanierRequest;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
@Transactional
public class PanierService {

    private static final BigDecimal COEFFICIENT_SURPRISE =
            new BigDecimal("0.50");

    private final PanierRepository panierRepository;
    private final ArticlePanierRepository articlePanierRepository;
    private final PizzaRepository pizzaRepository;
    private final TailleRepository tailleRepository;
    private final PateRepository pateRepository;
    private final GarnitureRepository garnitureRepository;
    private final UtilisateurService utilisateurService;
    private final SurprisePizzaRepository surprisePizzaRepository;

    public PanierService(
            PanierRepository panierRepository,
            ArticlePanierRepository articlePanierRepository,
            PizzaRepository pizzaRepository,
            TailleRepository tailleRepository,
            PateRepository pateRepository,
            GarnitureRepository garnitureRepository,
            UtilisateurService utilisateurService,
            SurprisePizzaRepository surprisePizzaRepository) {

        this.panierRepository = panierRepository;
        this.articlePanierRepository = articlePanierRepository;
        this.pizzaRepository = pizzaRepository;
        this.tailleRepository = tailleRepository;
        this.pateRepository = pateRepository;
        this.garnitureRepository = garnitureRepository;
        this.utilisateurService = utilisateurService;
        this.surprisePizzaRepository = surprisePizzaRepository;
    }

    private BigDecimal appliquerReduction(BigDecimal prixBase) {
        return prixBase
                .multiply(COEFFICIENT_SURPRISE)
                .setScale(2, RoundingMode.HALF_UP);
    }

    // Ajouter une pizza personnalisée au panier
    public ArticlePanier ajouterAuPanier(
            String email,
            AjouterAuPanierRequest request) {

        if (request.getIdPizza() == null
                || request.getIdTaille() == null
                || request.getIdPate() == null
                || request.getQuantite() <= 0) {

            throw new IllegalArgumentException(
                    "Les informations de la pizza sont invalides."
            );
        }

        String commentaire = request.getCommentaire() == null
                ? ""
                : request.getCommentaire().trim();

        if (commentaire.length() > 500) {
            throw new IllegalArgumentException(
                    "Le commentaire ne doit pas dépasser 500 caractères."
            );
        }

        Utilisateur utilisateur =
                utilisateurService.recupererProfil(email);

        Pizza pizza = pizzaRepository.findById(request.getIdPizza())
                .orElseThrow(() ->
                        new IllegalArgumentException("Pizza introuvable.")
                );

        if (!pizza.isDisponible()) {
            throw new IllegalArgumentException(
                    "Cette pizza n'est pas disponible."
            );
        }

        boolean pizzaSurprise = request.isPizzaSurprise();

        if (pizzaSurprise) {
            SurprisePizza surprise = surprisePizzaRepository
                    .findByUtilisateur_IdUtilisateurAndDateSurprise(
                            utilisateur.getIdUtilisateur(),
                            java.time.LocalDate.now()
                    )
                    .orElseThrow(() ->
                            new IllegalArgumentException(
                                    "Aucune offre surprise disponible aujourd'hui."
                            )
                    );

            if (!surprise.getPizza().getIdPizza().equals(pizza.getIdPizza())) {
                throw new IllegalArgumentException(
                        "Cette pizza ne correspond pas à votre offre surprise."
                );
            }

            if (!surprise.isAcceptee()) {
                throw new IllegalArgumentException(
                        "Vous devez accepter la surprise avant de bénéficier de la réduction."
                );
            }

            if (request.getQuantite() != 1) {
                throw new IllegalArgumentException(
                        "La réduction surprise s'applique à une seule pizza."
                );
            }
        }

        Taille taille = tailleRepository.findById(request.getIdTaille())
                .orElseThrow(() ->
                        new IllegalArgumentException("Taille introuvable.")
                );

        Pate pate = pateRepository.findById(request.getIdPate())
                .orElseThrow(() ->
                        new IllegalArgumentException("Pâte introuvable.")
                );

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

        for (Garniture garniture : garnitures) {
            if (!garniture.isDisponible()) {
                throw new IllegalArgumentException(
                        "Une garniture sélectionnée est indisponible."
                );
            }
        }

        BigDecimal prixBasePizza = pizza.getPrixBase();

        if (pizzaSurprise) {
            prixBasePizza = appliquerReduction(prixBasePizza);
        }

        BigDecimal prix = prixBasePizza
                .add(taille.getSupplement())
                .add(pate.getSupplement());

        for (Garniture garniture : garnitures) {
            prix = prix.add(garniture.getPrix());
        }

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

        List<ArticlePanier> articles =
                articlePanierRepository.findByPanier(panier);

        if (pizzaSurprise
                && articles.stream().anyMatch(ArticlePanier::isPizzaSurprise)) {
            throw new IllegalArgumentException(
                    "Votre pizza surprise est déjà dans votre panier."
            );
        }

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
                            && article.isPizzaSurprise() == pizzaSurprise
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

        ArticlePanier nouvelArticle = new ArticlePanier();

        nouvelArticle.setPanier(panier);
        nouvelArticle.setPizza(pizza);
        nouvelArticle.setTaille(taille);
        nouvelArticle.setPate(pate);
        nouvelArticle.setGarnitures(new HashSet<>(garnitures));
        nouvelArticle.setQuantite(request.getQuantite());
        nouvelArticle.setPrixUnitaire(prix);
        nouvelArticle.setCommentaire(commentaire);
        nouvelArticle.setPizzaSurprise(pizzaSurprise);

        return articlePanierRepository.save(nouvelArticle);
    }

    // Vérifier que l'article appartient au client connecté
    private ArticlePanier recupererArticleDuClient(
            String email,
            Long idArticle) {

        if (idArticle == null) {
            throw new IllegalArgumentException(
                    "Identifiant de l'article invalide."
            );
        }

        Utilisateur utilisateur =
                utilisateurService.recupererProfil(email);

        ArticlePanier article = articlePanierRepository.findById(idArticle)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Article introuvable dans le panier."
                        )
                );

        if (!Objects.equals(
                article.getPanier().getUtilisateur().getIdUtilisateur(),
                utilisateur.getIdUtilisateur())) {

            throw new IllegalArgumentException(
                    "Vous ne pouvez pas modifier cet article."
            );
        }

        return article;
    }

    // Modifier réellement la quantité dans la base de données
    public ArticlePanier modifierQuantite(
            String email,
            Long idArticle,
            int nouvelleQuantite) {

        if (nouvelleQuantite < 1) {
            throw new IllegalArgumentException(
                    "La quantité doit être au minimum égale à 1."
            );
        }

        ArticlePanier article =
                recupererArticleDuClient(email, idArticle);

        if (article.isPizzaSurprise() && nouvelleQuantite != 1) {
            throw new IllegalArgumentException(
                    "La quantité d'une pizza surprise doit rester égale à 1."
            );
        }

        article.setQuantite(nouvelleQuantite);

        return articlePanierRepository.save(article);
    }

    // Supprimer réellement un article de la base de données
    public void supprimerArticle(String email, Long idArticle) {

        ArticlePanier article =
                recupererArticleDuClient(email, idArticle);

        articlePanierRepository.delete(article);
    }

    // Consulter le panier du client connecté
    public List<ArticlePanierResponse> consulterPanier(String email) {

        Utilisateur utilisateur =
                utilisateurService.recupererProfil(email);

        Panier panier = panierRepository
                .findByUtilisateur(utilisateur)
                .orElse(null);

        if (panier == null) {
            return List.of();
        }

        List<ArticlePanier> articles =
                articlePanierRepository.findByPanier(panier)
                        .stream()
                        .sorted(Comparator.comparing(
                                ArticlePanier::getIdArticle))
                        .toList();

        List<ArticlePanierResponse> resultat = new ArrayList<>();

        for (ArticlePanier article : articles) {

            BigDecimal sousTotal = article.getPrixUnitaire()
                    .multiply(BigDecimal.valueOf(article.getQuantite()));

            List<String> nomsGarnitures =
                    article.getGarnitures().stream()
                            .map(Garniture::getNom)
                            .toList();

            BigDecimal prixOriginalUnitaire = article.getPrixUnitaire();

            if (article.isPizzaSurprise()) {
                BigDecimal prixBase = article.getPizza().getPrixBase();
                BigDecimal remise =
                        prixBase.subtract(appliquerReduction(prixBase));

                prixOriginalUnitaire =
                        article.getPrixUnitaire().add(remise);
            }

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
                            article.getCommentaire(),
                            article.isPizzaSurprise(),
                            prixOriginalUnitaire
                    );

            resultat.add(dto);
        }

        return resultat;
    }
}
