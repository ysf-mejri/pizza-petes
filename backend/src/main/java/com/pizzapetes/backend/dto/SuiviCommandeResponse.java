package com.pizzapetes.backend.dto;

public record SuiviCommandeResponse(
        Long idCommande,
        String statut,
        String libelle,
        int etape,
        int totalEtapes
) {}