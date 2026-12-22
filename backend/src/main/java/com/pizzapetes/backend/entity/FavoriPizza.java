
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(
    name = "favori_pizza",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"id_utilisateur", "id_pizza"}
    )
)
@Getter
@Setter
@NoArgsConstructor
public class FavoriPizza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idFavori;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_utilisateur", nullable = false)
    private Utilisateur utilisateur;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "id_pizza", nullable = false)
    private Pizza pizza;
}
