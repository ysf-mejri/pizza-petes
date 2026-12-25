
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.SuiviCommandeResponse;
import com.pizzapetes.backend.entity.Commande;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.CommandeRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class SuiviCommandeService {

    private final CommandeRepository commandeRepository;
    private final UtilisateurService utilisateurService;

    public SuiviCommandeService(
            CommandeRepository commandeRepository,
            UtilisateurService utilisateurService) {
        this.commandeRepository = commandeRepository;
        this.utilisateurService = utilisateurService;
    }

    public SuiviCommandeResponse getStatut(Long id, String email) {

        Utilisateur utilisateur = utilisateurService.recupererProfil(email);

        Commande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        if (!commande.getUtilisateur().getIdUtilisateur()
                .equals(utilisateur.getIdUtilisateur())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez pas suivre cette commande.");
        }

        String libelle;
        int etape;

        switch (commande.getStatut()) {
            case EN_ATTENTE -> {
                libelle = "Reçue";
                etape = 1;
            }
            case EN_PREPARATION -> {
                libelle = "En préparation";
                etape = 2;
            }
            case PRETE -> {
                libelle = "En livraison";
                etape = 3;
            }
            case LIVREE -> {
                libelle = "Livrée";
                etape = 4;
            }
            default -> {
                libelle = "Annulée";
                etape = 0;
            }
        }

        return new SuiviCommandeResponse(
                commande.getIdCommande(),
                commande.getStatut().name(),
                libelle,
                etape,
                4
        );
    }
}
