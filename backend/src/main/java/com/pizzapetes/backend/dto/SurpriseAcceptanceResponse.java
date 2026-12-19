
package com.pizzapetes.backend.dto;

import java.math.BigDecimal;

public record SurpriseAcceptanceResponse(
        Long pizzaId,
        String pizzaName,
        BigDecimal originalPrice,
        BigDecimal discountedPrice,
        int discountPercentage
) {
}
