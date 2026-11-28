package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.PizzaRequest;                    // NOUVEAU
import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.entity.Pizza;                        // NOUVEAU
import com.pizzapetes.backend.repository.PizzaRepository;
import org.springframework.http.HttpStatus;                        // NOUVEAU
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;   // NOUVEAU
import org.springframework.web.server.ResponseStatusException;     // NOUVEAU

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

    // NOUVEAU : ST-23.2
    @Transactional
    public PizzaResponse ajouter(PizzaRequest req) {
        String nom = req.getNom().trim();

        if (pizzaRepository.existsByNomIgnoreCase(nom)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Une pizza nommée « " + nom + " » existe déjà.");
        }

        Pizza pizza = new Pizza();
        pizza.setNom(nom);
        pizza.setDescription(req.getDescription() == null ? null : req.getDescription().trim());
        pizza.setPrixBase(req.getPrix());

        Pizza p = pizzaRepository.save(pizza);
        return new PizzaResponse(
                p.getIdPizza(), p.getNom(), p.getDescription(), p.getPrixBase(), p.isDisponible());
    }
}