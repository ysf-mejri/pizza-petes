
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class ClientCommandeService {

    private final CommandeRepository commandeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PanierRepository panierRepository;
    private final ArticlePanierRepository articlePanierRepository;

    public ClientCommandeService(
            CommandeRepository commandeRepository,
            UtilisateurRepository utilisateurRepository,
            PanierRepository panierRepository,
            ArticlePanierRepository articlePanierRepository) {

        this.commandeRepository = commandeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.panierRepository = panierRepository;
        this.articlePanierRepository = articlePanierRepository;
    }

    public CommandeCreeResponse creerCommande(
            CreerCommandeRequest request,
            String emailClient) {

        // 1. Vérifier le client connecté
        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(emailClient)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"
                ));

        // 2. Vérifier la requête
        if (request == null || request.methode() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Veuillez choisir un mode de réception"
            );
        }

        // 3. Vérifier les informations de livraison
        if (request.methode() == MethodeCommande.LIVRAISON) {

            if (request.adresseLivraison() == null
                    || request.adresseLivraison().isBlank()
                    || request.villeLivraison() == null
                    || request.villeLivraison().isBlank()
                    || request.telephoneLivraison() == null
                    || !request.telephoneLivraison().matches("^[0-9]{8}$")) {

                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Veuillez vérifier l'adresse, la ville et le téléphone"
                );
            }
        }

        // 4. Récupérer le panier du client
        Panier panier = panierRepository
                .findByUtilisateur(utilisateur)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Votre panier est vide"
                ));

        // 5. Récupérer les articles du panier
        List<ArticlePanier> articles =
                articlePanierRepository.findByPanier(panier);

        if (articles.isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Votre panier est vide"
            );
        }

        // 6. Créer la commande
        Commande commande = new Commande();

        commande.setUtilisateur(utilisateur);
        commande.setDateCommande(LocalDateTime.now());
        commande.setMethode(request.methode());
        commande.setStatut(StatutCommande.EN_ATTENTE);

        if (request.methode() == MethodeCommande.LIVRAISON) {
            commande.setAdresseLivraison(
                    request.adresseLivraison().trim()
            );
            commande.setVilleLivraison(
                    request.villeLivraison().trim()
            );
            commande.setTelephoneLivraison(
                    request.telephoneLivraison().trim()
            );
        }

        BigDecimal totalCommande = BigDecimal.ZERO;

        // 7. Transformer chaque article du panier en ligne de commande
        for (ArticlePanier article : articles) {

            if (article.getQuantite() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La quantité doit être supérieure à zéro"
                );
            }

            Pizza pizza = article.getPizza();
            Taille taille = article.getTaille();
            Pate pate = article.getPate();

            if (!pizza.isDisponible()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La pizza " + pizza.getNom() + " n'est pas disponible"
                );
            }

            // 8. Vérifier les garnitures sélectionnées
            Set<Garniture> garnituresSelectionnees =
                    article.getGarnitures() == null
                            ? new HashSet<>()
                            : new HashSet<>(article.getGarnitures());

            Set<Long> garnituresAutorisees = new HashSet<>();

            for (PizzaGarniture pg : pizza.getPizzaGarnitures()) {
                garnituresAutorisees.add(
                        pg.getGarniture().getIdGarniture()
                );
            }

            for (Garniture garniture : garnituresSelectionnees) {

                if (!garnituresAutorisees.contains(
                        garniture.getIdGarniture())) {

                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Une garniture ne correspond pas à cette pizza"
                    );
                }

                if (!garniture.isDisponible()) {
                    throw new ResponseStatusException(
                            HttpStatus.BAD_REQUEST,
                            "Une garniture sélectionnée est indisponible"
                    );
                }
            }

            // 9. Calculer le prix unitaire avec les garnitures
            BigDecimal prixUnitaire = pizza.getPrixBase()
                    .add(taille.getSupplement())
                    .add(pate.getSupplement());

            for (Garniture garniture : garnituresSelectionnees) {
                prixUnitaire = prixUnitaire.add(garniture.getPrix());
            }

            // 10. Calculer le sous-total
            BigDecimal sousTotal = prixUnitaire.multiply(
                    BigDecimal.valueOf(article.getQuantite())
            );

            totalCommande = totalCommande.add(sousTotal);

            // 11. Créer la ligne de commande
            LigneCommande ligne = new LigneCommande();

            ligne.setCommande(commande);
            ligne.setPizza(pizza);
            ligne.setTaille(taille);
            ligne.setPate(pate);
            ligne.setQuantite(article.getQuantite());
            ligne.setPrixUnitaire(prixUnitaire);
            ligne.setGarnitures(garnituresSelectionnees);

            commande.getLignes().add(ligne);
        }

        // 12. Enregistrer la commande
        commande.setTotal(totalCommande);

        Commande commandeEnregistree =
                commandeRepository.save(commande);

        // 13. Vider le panier après l'enregistrement réussi
        articlePanierRepository.deleteAll(articles);

        // 14. Retourner la confirmation
        return new CommandeCreeResponse(
                commandeEnregistree.getIdCommande(),
                commandeEnregistree.getDateCommande(),
                commandeEnregistree.getStatut().name(),
                commandeEnregistree.getTotal(),
                "Commande créée avec succès"
        );
    }
}
