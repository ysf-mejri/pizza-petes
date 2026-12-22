
package com.pizzapetes.backend.dto;

import java.math.BigDecimal;
import java.util.List;

public class ArticlePanierResponse {

    private Long idArticle;
    private String nomPizza;
    private String imageUrl;
    private String nomTaille;
    private String nomPate;
    private List<String> garnitures;
    private int quantite;
    private BigDecimal prixUnitaire;
    private BigDecimal sousTotal;
    private String commentaire;

    public ArticlePanierResponse(
            Long idArticle,
            String nomPizza,
            String imageUrl,
            String nomTaille,
            String nomPate,
            List<String> garnitures,
            int quantite,
            BigDecimal prixUnitaire,
            BigDecimal sousTotal,
            String commentaire) {

        this.idArticle = idArticle;
        this.nomPizza = nomPizza;
        this.imageUrl = imageUrl;
        this.nomTaille = nomTaille;
        this.nomPate = nomPate;
        this.garnitures = garnitures;
        this.quantite = quantite;
        this.prixUnitaire = prixUnitaire;
        this.sousTotal = sousTotal;
        this.commentaire = commentaire;
    }

    public Long getIdArticle() { return idArticle; }
    public String getNomPizza() { return nomPizza; }
    public String getImageUrl() { return imageUrl; }
    public String getNomTaille() { return nomTaille; }
    public String getNomPate() { return nomPate; }
    public List<String> getGarnitures() { return garnitures; }
    public int getQuantite() { return quantite; }
    public BigDecimal getPrixUnitaire() { return prixUnitaire; }
    public BigDecimal getSousTotal() { return sousTotal; }
    public String getCommentaire() { return commentaire; }
}
