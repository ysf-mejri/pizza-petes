
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.CommandeRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import com.pizzapetes.backend.repository.PanierRepository;
import com.pizzapetes.backend.repository.UtilisateurRepository;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@Transactional(readOnly = true)
public class CommandeService {

   private final CommandeRepository commandeRepository;
private final UtilisateurRepository utilisateurRepository;
private final PanierRepository panierRepository;

public CommandeService(
        CommandeRepository commandeRepository,
        UtilisateurRepository utilisateurRepository,
        PanierRepository panierRepository) {

    this.commandeRepository = commandeRepository;
    this.utilisateurRepository = utilisateurRepository;
    this.panierRepository = panierRepository;
}
@Transactional
public Long creerCommande(String email, CreerCommandeRequest request) {

    Utilisateur utilisateur = utilisateurRepository.findByEmail(email)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Utilisateur introuvable"));

    if (request.getMethode() == null) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Méthode de commande obligatoire");
    }

    if (request.getMethode() == MethodeCommande.LIVRAISON) {
        if (request.getAdresseLivraison() == null
                || request.getAdresseLivraison().isBlank()
                || request.getVilleLivraison() == null
                || request.getVilleLivraison().isBlank()
                || request.getTelephoneLivraison() == null
                || request.getTelephoneLivraison().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Adresse, ville et téléphone obligatoires pour la livraison");
        }
    }

    Panier panier = panierRepository.findByUtilisateur(utilisateur)
            .orElseThrow(() -> new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Panier introuvable"));

    if (panier.getArticles() == null || panier.getArticles().isEmpty()) {
        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST, "Votre panier est vide");
    }

    Commande commande = new Commande();

    commande.setUtilisateur(utilisateur);
    commande.setDateCommande(LocalDateTime.now());
    commande.setMethode(request.getMethode());
    commande.setStatut(StatutCommande.EN_ATTENTE);

    if (request.getMethode() == MethodeCommande.LIVRAISON) {
        commande.setAdresseLivraison(request.getAdresseLivraison());
        commande.setVilleLivraison(request.getVilleLivraison());
        commande.setTelephoneLivraison(request.getTelephoneLivraison());
    }

    commande.setLignes(new java.util.ArrayList<>());

    BigDecimal total = BigDecimal.ZERO;

    for (ArticlePanier article : panier.getArticles()) {

        LigneCommande ligne = new LigneCommande();

        ligne.setPizza(article.getPizza());
        ligne.setTaille(article.getTaille());
        ligne.setPate(article.getPate());
        ligne.setQuantite(article.getQuantite());
        ligne.setPrixUnitaire(article.getPrixUnitaire());
        ligne.setGarnitures(new HashSet<>(article.getGarnitures()));

        commande.ajouterLigne(ligne);

        BigDecimal sousTotal = article.getPrixUnitaire()
                .multiply(BigDecimal.valueOf(article.getQuantite()));

        total = total.add(sousTotal);
    }

    commande.setTotal(total);

    Commande commandeEnregistree = commandeRepository.save(commande);

    panier.getArticles().clear();
    panierRepository.save(panier);

    return commandeEnregistree.getIdCommande();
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
}
