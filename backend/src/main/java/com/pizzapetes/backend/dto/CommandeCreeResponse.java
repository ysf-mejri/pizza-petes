package com.pizzapetes.backend.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record CommandeCreeResponse(
        Long idCommande,
        LocalDateTime dateCommande,
        String statut,
        BigDecimal total,
        String message
) {
}