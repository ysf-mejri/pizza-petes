
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.PizzaRequest;
import com.pizzapetes.backend.dto.PizzaResponse;

import com.pizzapetes.backend.entity.Garniture;
import com.pizzapetes.backend.entity.Pizza;
import com.pizzapetes.backend.entity.PizzaGarniture;
import com.pizzapetes.backend.entity.PizzaGarnitureId;

import com.pizzapetes.backend.repository.GarnitureRepository;
import com.pizzapetes.backend.repository.PizzaGarnitureRepository;
import com.pizzapetes.backend.repository.PizzaRepository;
import com.pizzapetes.backend.repository.FavoriPizzaRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.Collections;
import java.util.List;

@Service
public class PizzaService {

    private final PizzaRepository pizzaRepository;
    private final GarnitureRepository garnitureRepository;
    private final PizzaGarnitureRepository pizzaGarnitureRepository;
    private final FavoriPizzaRepository favoriPizzaRepository;

    public PizzaService(
            PizzaRepository pizzaRepository,
            GarnitureRepository garnitureRepository,
            PizzaGarnitureRepository pizzaGarnitureRepository,
            FavoriPizzaRepository favoriPizzaRepository) {

        this.pizzaRepository = pizzaRepository;
        this.garnitureRepository = garnitureRepository;
        this.pizzaGarnitureRepository = pizzaGarnitureRepository;
        this.favoriPizzaRepository = favoriPizzaRepository;
    }

    // Catalogue complet pour l'administration
    @Transactional(readOnly = true)
    public List<PizzaResponse> getCatalogue() {
        return pizzaRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Catalogue client : uniquement les pizzas disponibles
    @Transactional(readOnly = true)
    public List<PizzaResponse> getCatalogueClient() {
        return pizzaRepository.findByDisponibleTrue()
                .stream()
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

        pizza = pizzaRepository.save(pizza);

        ajouterGarnitures(pizza, request.getGarnitureIds());

        return toResponse(pizza);
    }

    // Modifier une pizza
    @Transactional
    public PizzaResponse modifier(Long id, PizzaRequest request) {

        Pizza pizza = pizzaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pizza introuvable"
                ));

        pizza.setNom(request.getNom());
        pizza.setDescription(request.getDescription());
        pizza.setPrixBase(request.getPrixBase());
        pizza.setDisponible(request.getDisponible());

        // Remplacer les anciennes garnitures
        pizza.getPizzaGarnitures().clear();

        ajouterGarnitures(pizza, request.getGarnitureIds());

        return toResponse(pizzaRepository.save(pizza));
    }

    // Associer les garnitures à une pizza
    private void ajouterGarnitures(
            Pizza pizza,
            List<Long> garnitureIds) {

        if (garnitureIds == null || garnitureIds.isEmpty()) {
            return;
        }

        for (Long garnitureId : garnitureIds) {

            Garniture garniture = garnitureRepository.findById(garnitureId)
                    .orElseThrow(() -> new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Garniture introuvable : " + garnitureId
                    ));

            PizzaGarniture association = new PizzaGarniture();

            PizzaGarnitureId associationId = new PizzaGarnitureId();
            associationId.setIdPizza(pizza.getIdPizza());
            associationId.setIdGarniture(garniture.getIdGarniture());

            association.setId(associationId);
            association.setPizza(pizza);
            association.setGarniture(garniture);

            pizza.getPizzaGarnitures().add(association);
        }
    }

    // Convertir une entité Pizza en réponse
    private PizzaResponse toResponse(Pizza pizza) {

        List<Long> garnitureIds =
                pizza.getPizzaGarnitures() == null
                        ? Collections.emptyList()
                        : pizza.getPizzaGarnitures()
                                .stream()
                                .map(pg -> pg.getGarniture().getIdGarniture())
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
    }

    // Supprimer une pizza
    @Transactional
    public void supprimer(Long id) {

        Pizza pizza = pizzaRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Pizza introuvable"
                ));

        // IMPORTANT : conserver la protection des favoris
        favoriPizzaRepository.deleteByPizza_IdPizza(id);

        // Supprimer la pizza
        pizzaRepository.delete(pizza);
    }
}
