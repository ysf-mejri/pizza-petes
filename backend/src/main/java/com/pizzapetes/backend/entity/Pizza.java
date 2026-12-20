package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "pizza")
@Getter
@Setter
@NoArgsConstructor
public class Pizza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long idPizza;

    @Column(nullable = false)
    private String nom;

    private String description;

    @Column(name = "image_url")
    private String imageUrl;

    @Column(nullable = false)
    private BigDecimal prixBase;

    @Column(nullable = false)
    private boolean disponible = true;

    @OneToMany(
            mappedBy = "pizza",
            cascade = CascadeType.ALL,
            orphanRemoval = true
    )
    private List<PizzaGarniture> pizzaGarnitures = new ArrayList<>();
}