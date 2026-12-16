package com.pizzapetes.backend.entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "pizza_garniture")
@Getter
@Setter
@NoArgsConstructor
public class PizzaGarniture {

    @EmbeddedId
    private PizzaGarnitureId id;

    @ManyToOne
    @MapsId("idPizza")
    @JoinColumn(name = "id_pizza")
    @JsonIgnore
    private Pizza pizza;

    @ManyToOne
    @MapsId("idGarniture")
    @JoinColumn(name = "id_garniture")
    private Garniture garniture;
}