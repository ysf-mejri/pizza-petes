package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.SuiviCommandeResponse;
import com.pizzapetes.backend.entity.Commande;
import com.pizzapetes.backend.repository.CommandeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SuiviCommandeService {

    private final CommandeRepository commandeRepository;

    public SuiviCommandeService(CommandeRepository commandeRepository) {
        this.commandeRepository = commandeRepository;
    }

    public SuiviCommandeResponse getStatut(Long id) {
        Commande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        String libelle;
        int etape;

        switch (commande.getStatut()) {
            case EN_ATTENTE -> { libelle = "Reçue"; etape = 1; }
            case EN_PREPARATION -> { libelle = "En préparation"; etape = 2; }
            case PRETE -> { libelle = "En livraison"; etape = 3; }
            case LIVREE -> { libelle = "Livrée"; etape = 4; }
            default -> { libelle = "Annulée"; etape = 0; }
        }

        return new SuiviCommandeResponse(
                commande.getIdCommande(),
                commande.getStatut().name(),
                libelle, etape, 4);
    }
}