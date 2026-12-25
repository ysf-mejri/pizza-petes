
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "ligne_commande")
@Getter
@Setter
@NoArgsConstructor
public class LigneCommande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idLigneCommande;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_commande", nullable = false)
    private Commande commande;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pizza", nullable = false)
    private Pizza pizza;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_taille", nullable = false)
    private Taille taille;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pate", nullable = false)
    private Pate pate;

    @Column(nullable = false)
    private int quantite;

    @Column(nullable = false)
    private BigDecimal prixUnitaire;

    // Commentaire personnalisé du client
    @Column(length = 500)
    private String commentaire;

    @ManyToMany
    @JoinTable(
            name = "ligne_commande_garniture",
            joinColumns = @JoinColumn(name = "id_ligne_commande"),
            inverseJoinColumns = @JoinColumn(name = "id_garniture")
    )
    private Set<Garniture> garnitures = new HashSet<>();
}
