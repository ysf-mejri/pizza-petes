package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entity.MethodeCommande;
import java.util.List;

public record CreerCommandeRequest(
        MethodeCommande methode,
        String adresseLivraison,
        String villeLivraison,
        String telephoneLivraison,
        List<LigneCommandeRequest> lignes
) {
}