
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.CommandeResponse;
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.service.FavoriService;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/favoris")
public class FavoriController {

    private final FavoriService favoriService;

    public FavoriController(FavoriService favoriService) {
        this.favoriService = favoriService;
    }

    // ==============================
    // PIZZAS FAVORITES
    // ==============================

    @PostMapping("/pizzas/{idPizza}")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> ajouterPizza(
            @PathVariable Long idPizza,
            Principal principal) {

        favoriService.ajouterPizza(principal.getName(), idPizza);

        return Map.of("message", "Pizza ajoutée aux favoris");
    }

    @DeleteMapping("/pizzas/{idPizza}")
    public Map<String, String> supprimerPizza(
            @PathVariable Long idPizza,
            Principal principal) {

        favoriService.supprimerPizza(principal.getName(), idPizza);

        return Map.of("message", "Pizza retirée des favoris");
    }

    @GetMapping("/pizzas")
    public List<PizzaResponse> listerPizzas(Principal principal) {
        return favoriService.listerPizzas(principal.getName());
    }

    // ==============================
    // COMMANDES FAVORITES
    // ==============================

    @PostMapping("/commandes/{idCommande}")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, String> ajouterCommande(
            @PathVariable Long idCommande,
            Principal principal) {

        favoriService.ajouterCommande(
                principal.getName(), idCommande);

        return Map.of("message", "Commande ajoutée aux favoris");
    }

    @DeleteMapping("/commandes/{idCommande}")
    public Map<String, String> supprimerCommande(
            @PathVariable Long idCommande,
            Principal principal) {

        favoriService.supprimerCommande(
                principal.getName(), idCommande);

        return Map.of("message", "Commande retirée des favoris");
    }

    @GetMapping("/commandes")
    public List<CommandeResponse> listerCommandes(Principal principal) {
        return favoriService.listerCommandes(principal.getName());
    }
}
