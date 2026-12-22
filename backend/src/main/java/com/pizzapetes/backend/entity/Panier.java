
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "paniers")
public class Panier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_panier")
    private Long idPanier;

    // Chaque panier appartient à un utilisateur
    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_utilisateur", nullable = false, unique = true)
    private Utilisateur utilisateur;

    // Un panier peut contenir plusieurs articles
    @OneToMany(
        mappedBy = "panier",
        cascade = CascadeType.ALL,
        orphanRemoval = true
    )
    private List<ArticlePanier> articles = new ArrayList<>();

    public Panier() {
    }

    public Long getIdPanier() {
        return idPanier;
    }

    public Utilisateur getUtilisateur() {
        return utilisateur;
    }

    public void setUtilisateur(Utilisateur utilisateur) {
        this.utilisateur = utilisateur;
    }

    public List<ArticlePanier> getArticles() {
        return articles;
    }

    public void setArticles(List<ArticlePanier> articles) {
        this.articles = articles;
    }
}
