package com.pizzapetes.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import java.math.BigDecimal;

@Getter
@AllArgsConstructor
public class PizzaResponse {
    private Long idPizza;
    private String nom;
    private String description;
    private BigDecimal prixBase;
    private boolean disponible;
}
