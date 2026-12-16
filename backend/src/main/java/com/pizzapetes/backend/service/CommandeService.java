
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.CommandeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;


import java.util.List;

@Service
@Transactional(readOnly = true)
public class CommandeService {

    private final CommandeRepository commandeRepository;

    public CommandeService(CommandeRepository commandeRepository) {
        this.commandeRepository = commandeRepository;
    }

    public List<CommandeResponse> rechercher(StatutCommande statut, String search) {
        String s = (search == null || search.isBlank()) ? null : search.trim();

        return commandeRepository.rechercher(statut, s).stream()
                .map(c -> new CommandeResponse(
                        c.getIdCommande(),
                        c.getUtilisateur().getPrenom() + " " + c.getUtilisateur().getNom(),
                        c.getUtilisateur().getEmail(),
                        c.getDateCommande(),
                        c.getMethode().name(),
                        c.getStatut().name(),
                        c.getTotal()))
                .toList();
    }

    public CommandeDetailResponse getDetail(Long id) {
        Commande c = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        List<LigneCommandeResponse> lignes = c.getLignes().stream()
                .map(l -> new LigneCommandeResponse(
                        l.getPizza().getNom(),
                        l.getTaille().getNom(),
                        l.getPate().getNom(),
                        l.getGarnitures().stream().map(Garniture::getNom).toList(),
                        l.getQuantite(),
                        l.getPrixUnitaire()))
                .toList();

        return new CommandeDetailResponse(
                c.getIdCommande(),
                c.getUtilisateur().getPrenom() + " " + c.getUtilisateur().getNom(),
                c.getUtilisateur().getEmail(),
                c.getDateCommande(),
                c.getMethode().name(),
                c.getStatut().name(),
                c.getTotal(),
                lignes);
    }

    @Transactional
    public void modifierStatut(Long id, StatutCommande nouveauStatut) {
        Commande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        if (nouveauStatut == null || nouveauStatut == StatutCommande.ANNULEE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Pour annuler une commande, utilisez la fonction d'annulation.");
        }

        commande.setStatut(nouveauStatut);
        commandeRepository.save(commande);
    }

    @Transactional
    public void annulerCommande(Long id) {
        Commande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        StatutCommande statutActuel = commande.getStatut();

        if (statutActuel != StatutCommande.EN_ATTENTE
                && statutActuel != StatutCommande.EN_PREPARATION) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cette commande ne peut pas être annulée.");
        }

        commande.setStatut(StatutCommande.ANNULEE);
        commandeRepository.save(commande);
    }

    public List<Pizza> getSuggestions(String email) {
        return commandeRepository.findPizzasLesPlusCommandees(
                        email,
                        StatutCommande.LIVREE
                ).stream()
                .limit(3)
                .toList();
    }
}
