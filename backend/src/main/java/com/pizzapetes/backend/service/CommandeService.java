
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
    private final UtilisateurService utilisateurService;

    public CommandeService(
            CommandeRepository commandeRepository,
            UtilisateurService utilisateurService) {

        this.commandeRepository = commandeRepository;
        this.utilisateurService = utilisateurService;
    }

    // ==========================================
    // RECHERCHE DES COMMANDES (ADMIN)
    // ==========================================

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

    // ==========================================
    // DETAIL D'UNE COMMANDE (ADMIN)
    // ==========================================

    public CommandeDetailResponse getDetail(Long id) {
        Commande c = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        return construireDetail(c);
    }

    // ==========================================
    // US13 : HISTORIQUE DES COMMANDES DU CLIENT
    // ==========================================

    public List<CommandeResponse> historiqueClient(String email) {

        Utilisateur utilisateur = utilisateurService.recupererProfil(email);

        return commandeRepository
                .findByUtilisateur_IdUtilisateurOrderByDateCommandeDesc(
                        utilisateur.getIdUtilisateur()
                )
                .stream()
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

    // ==========================================
    // US13 : DETAIL D'UNE COMMANDE DU CLIENT
    // ==========================================

    public CommandeDetailResponse getDetailClient(Long id, String email) {

        Utilisateur utilisateur = utilisateurService.recupererProfil(email);

        Commande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        if (!commande.getUtilisateur().getIdUtilisateur()
                .equals(utilisateur.getIdUtilisateur())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez pas consulter cette commande."
            );
        }

        return construireDetail(commande);
    }

    // ==========================================
    // CONSTRUCTION DU DETAIL D'UNE COMMANDE
    // ==========================================

    private CommandeDetailResponse construireDetail(Commande c) {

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

    // ==========================================
    // MODIFICATION DU STATUT (ADMIN)
    // ==========================================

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

    // ==========================================
    // ANNULATION D'UNE COMMANDE (ADMIN)
    // ==========================================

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
}
