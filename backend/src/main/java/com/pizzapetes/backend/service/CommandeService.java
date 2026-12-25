
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.dto.*;
import com.pizzapetes.backend.entity.*;
import com.pizzapetes.backend.repository.CommandeRepository;
import com.pizzapetes.backend.repository.PanierRepository;
import com.pizzapetes.backend.repository.ArticlePanierRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.HashSet;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class CommandeService {

    private final CommandeRepository commandeRepository;
    private final UtilisateurService utilisateurService;
    private final PanierRepository panierRepository;
    private final ArticlePanierRepository articlePanierRepository;

    public CommandeService(
            CommandeRepository commandeRepository,
            UtilisateurService utilisateurService,
            PanierRepository panierRepository,
            ArticlePanierRepository articlePanierRepository) {

        this.commandeRepository = commandeRepository;
        this.utilisateurService = utilisateurService;
        this.panierRepository = panierRepository;
        this.articlePanierRepository = articlePanierRepository;
    }

    // ==========================================
    // CREATION D'UNE COMMANDE (CLIENT)
    // ==========================================

    @Transactional
    public Long creerCommande(String email, CreerCommandeRequest request) {

        Utilisateur utilisateur = utilisateurService.recupererProfil(email);

        if (request == null || request.getMethode() == null) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Méthode de commande obligatoire");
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

        List<ArticlePanier> articles =
                articlePanierRepository.findByPanier(panier);

        if (articles.isEmpty()) {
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

        BigDecimal total = BigDecimal.ZERO;

        for (ArticlePanier article : articles) {

            LigneCommande ligne = new LigneCommande();

            ligne.setPizza(article.getPizza());
            ligne.setTaille(article.getTaille());
            ligne.setPate(article.getPate());
            ligne.setQuantite(article.getQuantite());
            ligne.setPrixUnitaire(article.getPrixUnitaire());
            ligne.setGarnitures(new HashSet<>(article.getGarnitures()));
            ligne.setCommentaire(article.getCommentaire());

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

    // ==========================================
    // RECHERCHE DES COMMANDES (ADMIN)
    // ==========================================

    public List<CommandeResponse> rechercher(
            StatutCommande statut, String search) {

        String s = (search == null || search.isBlank())
                ? null : search.trim();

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
                        l.getGarnitures().stream()
                                .map(Garniture::getNom)
                                .toList(),
                        l.getQuantite(),
                        l.getPrixUnitaire(),
                        l.getCommentaire()))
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

    // ==========================================
    // ANNULATION D'UNE COMMANDE (CLIENT)
    // ==========================================

    @Transactional
    public void annulerCommandeClient(Long id, String email) {

        Utilisateur utilisateur = utilisateurService.recupererProfil(email);

        Commande commande = commandeRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Commande introuvable"));

        if (!commande.getUtilisateur().getIdUtilisateur()
                .equals(utilisateur.getIdUtilisateur())) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Vous ne pouvez pas annuler cette commande.");
        }

        if (commande.getStatut() != StatutCommande.EN_ATTENTE) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Cette commande ne peut plus être annulée.");
        }

        commande.setStatut(StatutCommande.ANNULEE);
        commandeRepository.save(commande);
    }

    // ==========================================
    // SUGGESTIONS DE PIZZAS
    // ==========================================

    public List<Pizza> getSuggestions(String email) {
        return commandeRepository.findPizzasLesPlusCommandees(
                        email,
                        StatutCommande.LIVREE
                ).stream()
                .limit(3)
                .toList();
    }
}
