
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "favori_commande",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"id_utilisateur", "id_commande"}
    )
)
@Getter
@Setter
@NoArgsConstructor
public class FavoriCommande {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idFavori;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_utilisateur", nullable = false)
    private Utilisateur utilisateur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_commande", nullable = false)
    private Commande commande;
}
