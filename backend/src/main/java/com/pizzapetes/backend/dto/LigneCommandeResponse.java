
package com.pizzapetes.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;

import java.math.BigDecimal;
import java.util.List;

@Getter
@AllArgsConstructor
public class LigneCommandeResponse {

    private String pizza;
    private String taille;
    private String pate;
    private List<String> garnitures;
    private int quantite;
    private BigDecimal prixUnitaire;
    private String commentaire;
}
