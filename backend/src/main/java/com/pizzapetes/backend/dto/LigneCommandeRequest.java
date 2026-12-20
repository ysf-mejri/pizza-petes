package com.pizzapetes.backend.dto;

import java.util.Set;

public record LigneCommandeRequest(
        Long idPizza,
        Long idTaille,
        Long idPate,
        int quantite,
        Set<Long> garnitureIds
) {
}
