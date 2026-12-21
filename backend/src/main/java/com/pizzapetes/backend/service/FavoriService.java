
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.CommandeResponse;
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.*;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.List;

@Service
@Transactional
public class FavoriService {

    private final FavoriPizzaRepository favoriPizzaRepository;
    private final FavoriCommandeRepository favoriCommandeRepository;
    private final UtilisateurRepository utilisateurRepository;
    private final PizzaRepository pizzaRepository;
    private final CommandeRepository commandeRepository;

    public FavoriService(
            FavoriPizzaRepository favoriPizzaRepository,
            FavoriCommandeRepository favoriCommandeRepository,
            UtilisateurRepository utilisateurRepository,
            PizzaRepository pizzaRepository,
            CommandeRepository commandeRepository) {

        this.favoriPizzaRepository = favoriPizzaRepository;
        this.favoriCommandeRepository = favoriCommandeRepository;
        this.utilisateurRepository = utilisateurRepository;
        this.pizzaRepository = pizzaRepository;
        this.commandeRepository = commandeRepository;
    }

    private Utilisateur trouverUtilisateur(String email) {
        return utilisateurRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Utilisateur introuvable"));
    }

    // ==============================
    // PIZZAS FAVORITES
    // ==============================

    public void ajouterPizza(String email, Long idPizza) {

        Utilisateur utilisateur = trouverUtilisateur(email);

        Pizza pizza = pizzaRepository.findById(idPizza)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pizza introuvable"));

        if (!favoriPizzaRepository.existsByUtilisateurAndPizza(
                utilisateur, pizza)) {

            FavoriPizza favori = new FavoriPizza();
            favori.setUtilisateur(utilisateur);
            favori.setPizza(pizza);

            favoriPizzaRepository.save(favori);
        }
    }

    public void supprimerPizza(String email, Long idPizza) {

        Utilisateur utilisateur = trouverUtilisateur(email);

        Pizza pizza = pizzaRepository.findById(idPizza)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pizza introuvable"));

        favoriPizzaRepository.deleteByUtilisateurAndPizza(
                utilisateur, pizza);
    }

    @Transactional(readOnly = true)
    public List<PizzaResponse> listerPizzas(String email) {

        Utilisateur utilisateur = trouverUtilisateur(email);

        return favoriPizzaRepository.findByUtilisateur(utilisateur)
                .stream()
                .map(f -> {
                    Pizza pizza = f.getPizza();

                    List<Long> garnitureIds =
                            pizza.getPizzaGarnitures() == null
                            ? Collections.emptyList()
                            : pizza.getPizzaGarnitures().stream()
                                    .map(pg -> pg.getGarniture()
                                            .getIdGarniture())
                                    .toList();

                    return new PizzaResponse(
                            pizza.getIdPizza(),
                            pizza.getNom(),
                            pizza.getDescription(),
                            pizza.getImageUrl(),
                            pizza.getPrixBase(),
                            pizza.isDisponible(),
                            garnitureIds
                    );
                })
                .toList();
    }

    // ==============================
    // COMMANDES FAVORITES
    // ==============================

    public void ajouterCommande(String email, Long idCommande) {

        Utilisateur utilisateur = trouverUtilisateur(email);

        Commande commande = commandeRepository
                .findByIdCommandeAndUtilisateur(idCommande, utilisateur)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"));

        if (!favoriCommandeRepository.existsByUtilisateurAndCommande(
                utilisateur, commande)) {

            FavoriCommande favori = new FavoriCommande();
            favori.setUtilisateur(utilisateur);
            favori.setCommande(commande);

            favoriCommandeRepository.save(favori);
        }
    }

    public void supprimerCommande(String email, Long idCommande) {

        Utilisateur utilisateur = trouverUtilisateur(email);

        Commande commande = commandeRepository
                .findByIdCommandeAndUtilisateur(idCommande, utilisateur)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Commande introuvable"));

        favoriCommandeRepository.deleteByUtilisateurAndCommande(
                utilisateur, commande);
    }

    @Transactional(readOnly = true)
    public List<CommandeResponse> listerCommandes(String email) {

        Utilisateur utilisateur = trouverUtilisateur(email);

        return favoriCommandeRepository.findByUtilisateur(utilisateur)
                .stream()
                .map(f -> {
                    Commande c = f.getCommande();

                    return new CommandeResponse(
                            c.getIdCommande(),
                            utilisateur.getPrenom() + " "
                                    + utilisateur.getNom(),
                            utilisateur.getEmail(),
                            c.getDateCommande(),
                            c.getMethode().name(),
                            c.getStatut().name(),
                            c.getTotal()
                    );
                })
                .toList();
    }
}
