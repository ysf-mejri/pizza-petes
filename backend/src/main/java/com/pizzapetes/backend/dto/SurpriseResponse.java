package com.pizzapetes.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record SurpriseResponse(
        LocalDate dateSurprise,
        boolean acceptee,
        SurprisePizzaInfo pizza,
        BigDecimal originalPrice,
        BigDecimal discountedPrice,
        int discountPercentage
) {
    public record SurprisePizzaInfo(
            Long idPizza,
            String nom,
            String description,
            String imageUrl,
            BigDecimal prixBase
    ) {
    }
}