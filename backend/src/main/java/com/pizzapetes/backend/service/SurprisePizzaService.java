
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.SurpriseAcceptanceResponse;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;

@Service
public class SurprisePizzaService {

    private final SurprisePizzaRepository surprisePizzaRepository;
    private final PizzaRepository pizzaRepository;
    private final UtilisateurRepository utilisateurRepository;

    public SurprisePizzaService(
            SurprisePizzaRepository surprisePizzaRepository,
            PizzaRepository pizzaRepository,
            UtilisateurRepository utilisateurRepository) {

        this.surprisePizzaRepository = surprisePizzaRepository;
        this.pizzaRepository = pizzaRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    public SurprisePizza getDailySurprise(String email) {

        Utilisateur utilisateur = utilisateurRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("Utilisateur introuvable"));

        LocalDate today = LocalDate.now();

        return surprisePizzaRepository
                .findByUtilisateur_IdUtilisateurAndDateSurprise(
                        utilisateur.getIdUtilisateur(), today)
                .orElseGet(() -> {

                    Pizza pizza = pizzaRepository.findRandomAvailablePizza()
                            .orElseThrow(() ->
                                    new RuntimeException("Aucune pizza disponible"));

                    SurprisePizza surprise = new SurprisePizza();
                    surprise.setUtilisateur(utilisateur);
                    surprise.setPizza(pizza);
                    surprise.setDateSurprise(today);

                    return surprisePizzaRepository.save(surprise);
                });
    }

    // Accept the daily surprise and calculate the 50% discount
    public SurpriseAcceptanceResponse acceptDailySurprise(String email) {

        SurprisePizza surprise = getDailySurprise(email);

        Pizza pizza = surprise.getPizza();

        BigDecimal originalPrice = pizza.getPrixBase();

        BigDecimal discountedPrice = originalPrice.multiply(
                new BigDecimal("0.50")
        );

        return new SurpriseAcceptanceResponse(
                pizza.getIdPizza(),
                pizza.getNom(),
                originalPrice,
                discountedPrice,
                50
        );
    }
}
