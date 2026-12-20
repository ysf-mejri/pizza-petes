package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Service
public class ClientCommandeService {

    private final CommandeRepository commandeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PizzaRepository pizzaRepository;
    private final TailleRepository tailleRepository;
    private final PateRepository pateRepository;

    public ClientCommandeService(
            CommandeRepository commandeRepository,
            UtilisateurRepository utilisateurRepository,
            PizzaRepository pizzaRepository,
            TailleRepository tailleRepository,
            PateRepository pateRepository) {

        this.commandeRepository = commandeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.pizzaRepository = pizzaRepository;
        this.tailleRepository = tailleRepository;
        this.pateRepository = pateRepository;
    }

    @Transactional
    public CommandeCreeResponse creerCommande(
            CreerCommandeRequest request,
            String emailClient) {

        // 1. Vérifier le client
        Utilisateur utilisateur = utilisateurRepository
                .findByEmail(emailClient)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"
                ));

        // 2. Vérifier le panier
        if (request.lignes() == null || request.lignes().isEmpty()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Le panier est vide"
            );
        }

        if (request.methode() == null) {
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

        // 4. Créer la commande
        Commande commande = new Commande();

        commande.setUtilisateur(utilisateur);
        commande.setDateCommande(java.time.LocalDateTime.now());
        commande.setMethode(request.methode());
        commande.setStatut(StatutCommande.EN_ATTENTE);

        if (request.methode() == MethodeCommande.LIVRAISON) {
            commande.setAdresseLivraison(request.adresseLivraison().trim());
            commande.setVilleLivraison(request.villeLivraison().trim());
            commande.setTelephoneLivraison(request.telephoneLivraison().trim());
        }

        BigDecimal totalCommande = BigDecimal.ZERO;

        // 5. Traiter chaque ligne
        for (LigneCommandeRequest ligneRequest : request.lignes()) {

            if (ligneRequest.quantite() <= 0) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La quantité doit être supérieure à zéro"
                );
            }

            Pizza pizza = pizzaRepository.findById(ligneRequest.idPizza())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Pizza introuvable"
                    ));

            if (!pizza.isDisponible()) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "La pizza " + pizza.getNom() + " n'est pas disponible"
                );
            }

            Taille taille = tailleRepository.findById(ligneRequest.idTaille())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Taille introuvable"
                    ));

            Pate pate = pateRepository.findById(ligneRequest.idPate())
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Pâte introuvable"
                    ));

            // 6. Vérifier les garnitures de cette pizza
            Set<Long> garnitureIds = ligneRequest.garnitureIds() == null
                    ? new HashSet<>()
                    : ligneRequest.garnitureIds();

            Set<Garniture> garnituresSelectionnees = new HashSet<>();

            Set<Long> garnituresAutorisees = new HashSet<>();

            for (PizzaGarniture pg : pizza.getPizzaGarnitures()) {
                garnituresAutorisees.add(
                        pg.getGarniture().getIdGarniture()
                );

                if (garnitureIds.contains(
                        pg.getGarniture().getIdGarniture())) {

                    if (!pg.getGarniture().isDisponible()) {
                        throw new ResponseStatusException(
                                HttpStatus.BAD_REQUEST,
                                "Une garniture sélectionnée est indisponible"
                        );
                    }

                    garnituresSelectionnees.add(pg.getGarniture());
                }
            }

            if (!garnituresAutorisees.containsAll(garnitureIds)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Une garniture ne correspond pas à cette pizza"
                );
            }

            // 7. Calculer le prix côté serveur
            BigDecimal prixUnitaire = pizza.getPrixBase()
                    .add(taille.getSupplement())
                    .add(pate.getSupplement());

            BigDecimal sousTotal = prixUnitaire.multiply(
                    BigDecimal.valueOf(ligneRequest.quantite())
            );

            totalCommande = totalCommande.add(sousTotal);

            // 8. Créer la ligne de commande
            LigneCommande ligne = new LigneCommande();

            ligne.setCommande(commande);
            ligne.setPizza(pizza);
            ligne.setTaille(taille);
            ligne.setPate(pate);
            ligne.setQuantite(ligneRequest.quantite());
            ligne.setPrixUnitaire(prixUnitaire);
            ligne.setGarnitures(garnituresSelectionnees);

            commande.getLignes().add(ligne);
        }

        // 9. Enregistrer la commande et ses lignes
        commande.setTotal(totalCommande);

        Commande commandeEnregistree =
                commandeRepository.save(commande);

        return new CommandeCreeResponse(
                commandeEnregistree.getIdCommande(),
                commandeEnregistree.getDateCommande(),
                commandeEnregistree.getStatut().name(),
                commandeEnregistree.getTotal(),
                "Commande créée avec succès"
        );
    }
}
