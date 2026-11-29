
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.PizzaRequest;
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.entity.Pizza;
import com.pizzapetes.backend.repository.PizzaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PizzaService {

    private final PizzaRepository pizzaRepository;

    public PizzaService(PizzaRepository pizzaRepository) {
        this.pizzaRepository = pizzaRepository;
    }

    public List<PizzaResponse> getCatalogue() {
        return pizzaRepository.findAll().stream()
                .map(p -> new PizzaResponse(
                        p.getIdPizza(),
                        p.getNom(),
                        p.getDescription(),
                        p.getPrixBase(),
                        p.isDisponible()))
                .toList();
    }

    @Transactional
    public PizzaResponse ajouter(PizzaRequest req) {
        String nom = req.getNom().trim();

        if (pizzaRepository.existsByNomIgnoreCase(nom)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Une pizza nommée « " + nom + " » existe déjà.");
        }

        Pizza pizza = new Pizza();
        pizza.setNom(nom);
        pizza.setDescription(
                req.getDescription() == null ? null : req.getDescription().trim());
        pizza.setPrixBase(req.getPrix());

        Pizza p = pizzaRepository.save(pizza);

        return convertirEnResponse(p);
    }

    // Récupérer une pizza par son identifiant
    public PizzaResponse getPizza(Long id) {
        Pizza pizza = trouverPizza(id);
        return convertirEnResponse(pizza);
    }

    // Modifier une pizza existante
    @Transactional
    public PizzaResponse modifier(Long id, PizzaRequest req) {
        Pizza pizza = trouverPizza(id);

        String nom = req.getNom().trim();

        // Vérifier que le nouveau nom n'appartient pas à une autre pizza
        boolean nomDejaUtilise = pizzaRepository.existsByNomIgnoreCase(nom);

        if (nomDejaUtilise && !pizza.getNom().equalsIgnoreCase(nom)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Une autre pizza porte déjà le nom « " + nom + " ».");
        }

        pizza.setNom(nom);
        pizza.setDescription(
                req.getDescription() == null ? null : req.getDescription().trim());
        pizza.setPrixBase(req.getPrix());

        Pizza p = pizzaRepository.save(pizza);

        return convertirEnResponse(p);
    }

    private Pizza trouverPizza(Long id) {
        return pizzaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pizza introuvable avec l'identifiant : " + id));
    }

    private PizzaResponse convertirEnResponse(Pizza p) {
        return new PizzaResponse(
                p.getIdPizza(),
                p.getNom(),
                p.getDescription(),
                p.getPrixBase(),
                p.isDisponible());
    }
}
