package com.pizzapetes.backend.dto;

import java.math.BigDecimal;

public record SuggestionResponse(
        Long idPizza,
        String nom,
        String description,
        String imageUrl,
        BigDecimal prixBase
) {
}