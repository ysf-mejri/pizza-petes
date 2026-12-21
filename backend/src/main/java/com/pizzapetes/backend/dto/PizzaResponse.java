package com.pizzapetes.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@AllArgsConstructor
public class PizzaResponse {

    private Long idPizza;
    private String nom;
    private String description;
    private String imageUrl;
    private BigDecimal prixBase;
    private boolean disponible;
    private List<Long> garnitureIds;
}