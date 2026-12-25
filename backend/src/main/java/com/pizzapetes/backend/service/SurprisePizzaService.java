package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.SurpriseAcceptanceResponse;
import com.pizzapetes.backend.dto.SurpriseResponse;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.*;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;

@Service
@Transactional
public class SurprisePizzaService {

    private static final int POURCENTAGE_REDUCTION = 50;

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

    // Prix après réduction, arrondi à 2 décimales
    private BigDecimal calculerPrixReduit(BigDecimal prix) {
        return prix
                .multiply(BigDecimal.valueOf(100 - POURCENTAGE_REDUCTION))
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    // Récupérer la surprise quotidienne du client (la crée si besoin)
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
                    surprise.setAcceptee(false);

                    return surprisePizzaRepository.save(surprise);
                });
    }

    // Version pour le frontend : uniquement les champs utiles
    public SurpriseResponse getDailySurpriseResponse(String email) {

        SurprisePizza surprise = getDailySurprise(email);
        Pizza pizza = surprise.getPizza();
        BigDecimal originalPrice = pizza.getPrixBase();

        return new SurpriseResponse(
                surprise.getDateSurprise(),
                surprise.isAcceptee(),
                new SurpriseResponse.SurprisePizzaInfo(
                        pizza.getIdPizza(),
                        pizza.getNom(),
                        pizza.getDescription(),
                        pizza.getImageUrl(),
                        originalPrice
                ),
                originalPrice,
                calculerPrixReduit(originalPrice),
                POURCENTAGE_REDUCTION
        );
    }

    // Accepter la surprise quotidienne et calculer la réduction de 50 %
    // Accepter la surprise quotidienne (sans danger si le client revient)
    public SurpriseAcceptanceResponse acceptDailySurprise(String email) {

        SurprisePizza surprise = getDailySurprise(email);

        Pizza pizza = surprise.getPizza();
        BigDecimal originalPrice = pizza.getPrixBase();

        if (!surprise.isAcceptee()) {
            surprise.setAcceptee(true);
            surprisePizzaRepository.save(surprise);
        }

        return new SurpriseAcceptanceResponse(
                pizza.getIdPizza(),
                pizza.getNom(),
                originalPrice,
                calculerPrixReduit(originalPrice),
                POURCENTAGE_REDUCTION
        );
    }
}