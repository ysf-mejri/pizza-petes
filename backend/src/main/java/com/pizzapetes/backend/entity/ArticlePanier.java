
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "articles_panier")
public class ArticlePanier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_article")
    private Long idArticle;

    // Panier auquel appartient cet article
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_panier", nullable = false)
    private Panier panier;

    // Pizza choisie
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pizza", nullable = false)
    private Pizza pizza;

    // Taille choisie
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_taille", nullable = false)
    private Taille taille;

    // Type de pâte choisi
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pate", nullable = false)
    private Pate pate;

    // Garnitures sélectionnées
    @ManyToMany
    @JoinTable(
            name = "article_panier_garnitures",
            joinColumns = @JoinColumn(name = "id_article"),
            inverseJoinColumns = @JoinColumn(name = "id_garniture")
    )
    private Set<Garniture> garnitures = new HashSet<>();

    // Commentaire facultatif du client
    @Column(name = "commentaire", length = 500)
    private String commentaire;

    // Quantité commandée
    @Column(nullable = false)
    private int quantite = 1;

    // Prix unitaire au moment de l'ajout
    @Column(name = "prix_unitaire", nullable = false, precision = 10, scale = 2)
    private BigDecimal prixUnitaire;

    // Indique si l'article bénéficie de l'offre surprise
    @Column(name = "pizza_surprise", nullable = false)
    private boolean pizzaSurprise = false;

    public ArticlePanier() {
    }

    public Long getIdArticle() {
        return idArticle;
    }

    public Panier getPanier() {
        return panier;
    }

    public void setPanier(Panier panier) {
        this.panier = panier;
    }

    public Pizza getPizza() {
        return pizza;
    }

    public void setPizza(Pizza pizza) {
        this.pizza = pizza;
    }

    public Taille getTaille() {
        return taille;
    }

    public void setTaille(Taille taille) {
        this.taille = taille;
    }

    public Pate getPate() {
        return pate;
    }

    public void setPate(Pate pate) {
        this.pate = pate;
    }

    public Set<Garniture> getGarnitures() {
        return garnitures;
    }

    public void setGarnitures(Set<Garniture> garnitures) {
        this.garnitures = garnitures;
    }

    public String getCommentaire() {
        return commentaire;
    }

    public void setCommentaire(String commentaire) {
        this.commentaire = commentaire;
    }

    public int getQuantite() {
        return quantite;
    }

    public void setQuantite(int quantite) {
        this.quantite = quantite;
    }

    public BigDecimal getPrixUnitaire() {
        return prixUnitaire;
    }

    public void setPrixUnitaire(BigDecimal prixUnitaire) {
        this.prixUnitaire = prixUnitaire;
    }

    public boolean isPizzaSurprise() {
        return pizzaSurprise;
    }

    public void setPizzaSurprise(boolean pizzaSurprise) {
        this.pizzaSurprise = pizzaSurprise;
    }
}
