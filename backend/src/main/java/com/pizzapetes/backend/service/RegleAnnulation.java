package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.StatutCommande;
import java.util.EnumSet;
import java.util.Set;

public final class RegleAnnulation {

    private static final Set<StatutCommande> ANNULABLES =
            EnumSet.of(StatutCommande.EN_ATTENTE, StatutCommande.EN_PREPARATION);

    private RegleAnnulation() {}

    public static boolean estAnnulable(StatutCommande statut) {
        return ANNULABLES.contains(statut);
    }

    // EN_PREPARATION -> "en preparation" (lisible dans les messages)
    public static String libelle(StatutCommande statut) {
        return statut.name().toLowerCase().replace('_', ' ');
    }
}