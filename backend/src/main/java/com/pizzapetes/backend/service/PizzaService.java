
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

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class PizzaService {

    private final PizzaRepository pizzaRepository;
    private final GarnitureRepository garnitureRepository;
    private final PizzaGarnitureRepository pizzaGarnitureRepository;

    public PizzaService(
            PizzaRepository pizzaRepository,
            GarnitureRepository garnitureRepository,
            PizzaGarnitureRepository pizzaGarnitureRepository) {

        this.pizzaRepository = pizzaRepository;
        this.garnitureRepository = garnitureRepository;
        this.pizzaGarnitureRepository = pizzaGarnitureRepository;
    }

    // Afficher le catalogue
    public List<PizzaResponse> getCatalogue() {
        return pizzaRepository.findAll()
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

        // Enregistrer d'abord la pizza
        pizza = pizzaRepository.save(pizza);

        // Enregistrer ses garnitures
        ajouterGarnitures(pizza, request.getGarnitureIds());

        return toResponse(pizza);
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

        // Supprimer les anciennes associations
        pizza.getPizzaGarnitures().clear();

        // Exécuter la suppression avant de recréer les associations
        pizzaRepository.flush();

        // Enregistrer les nouvelles associations
        ajouterGarnitures(pizza, request.getGarnitureIds());

        return toResponse(pizza);
    }

    // Associer et enregistrer les garnitures à une pizza
    private void ajouterGarnitures(Pizza pizza, List<Long> garnitureIds) {
          System.out.println("GARNITURE IDS RECUS : " + garnitureIds);

        if (garnitureIds == null || garnitureIds.isEmpty()) {
            return;
        }

        List<PizzaGarniture> associations = garnitureIds.stream()
                .distinct()
                .map(garnitureId -> {

                    Garniture garniture = garnitureRepository.findById(garnitureId)
                            .orElseThrow(() -> new ResponseStatusException(
                                    HttpStatus.NOT_FOUND,
                                    "Garniture introuvable : " + garnitureId));

                    PizzaGarnitureId associationId = new PizzaGarnitureId();
                    associationId.setIdPizza(pizza.getIdPizza());
                    associationId.setIdGarniture(garniture.getIdGarniture());

                    PizzaGarniture association = new PizzaGarniture();
                    association.setId(associationId);
                    association.setPizza(pizza);
                    association.setGarniture(garniture);

                    pizza.getPizzaGarnitures().add(association);

                    return association;
                })
                .toList();
        System.out.println("Pizza ID : " + pizza.getIdPizza());
        System.out.println("Nombre de garnitures à associer : " + associations.size());
        // Enregistrer explicitement les associations
        pizzaGarnitureRepository.saveAll(associations);
    }

    // Convertir une entité Pizza en réponse
    private PizzaResponse toResponse(Pizza pizza) {

        List<Long> garnitureIds = pizzaGarnitureRepository
                .findByPizza_IdPizza(pizza.getIdPizza())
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
                        HttpStatus.NOT_FOUND, "Pizza introuvable"));

        pizzaRepository.delete(pizza);
    }
    
}
