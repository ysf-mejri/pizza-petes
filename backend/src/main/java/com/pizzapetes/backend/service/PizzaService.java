
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.PizzaResponse;
import com.pizzapetes.backend.repository.PizzaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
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

    // Supprimer une pizza
    public void supprimerPizza(Long id) {

        if (!pizzaRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Pizza introuvable"
            );
        }

        pizzaRepository.deleteById(id);
    }
}

