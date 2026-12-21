package com.pizzapetes.backend.entity;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
public class PizzaGarnitureId implements Serializable {

    private Long idPizza;
    private Long idGarniture;
}