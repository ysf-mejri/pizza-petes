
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

    // Afficher le catalogue
    public List<PizzaResponse> getCatalogue() {
        return pizzaRepository.findAll().stream()
                .map(this::toResponse)
                .toList();
    }

    // Ajouter une pizza
    @Transactional
    public PizzaResponse ajouter(PizzaRequest request) {
        Pizza pizza = new Pizza();

        pizza.setNom(request.getNom());
        pizza.setDescription(request.getDescription());
        pizza.setPrixBase(request.getPrixBase());
        pizza.setDisponible(request.getDisponible());

        return toResponse(pizzaRepository.save(pizza));
    }

    // Modifier une pizza
    @Transactional
    public PizzaResponse modifier(Long id, PizzaRequest request) {
        Pizza pizza = pizzaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Pizza introuvable"));

        pizza.setNom(request.getNom());
        pizza.setDescription(request.getDescription());
        pizza.setPrixBase(request.getPrixBase());
        pizza.setDisponible(request.getDisponible());

        return toResponse(pizzaRepository.save(pizza));
    }

    // Convertir une entité Pizza en réponse
    private PizzaResponse toResponse(Pizza p) {
        return new PizzaResponse(
                p.getIdPizza(),
                p.getNom(),
                p.getDescription(),
                p.getPrixBase(),
                p.isDisponible()
        );
    }
}
