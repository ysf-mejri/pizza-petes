package com.pizzapetes.backend.entity;

import jakarta.persistence.Embeddable;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.io.Serializable;
import java.util.Objects;

@Embeddable
@Getter
@Setter
@NoArgsConstructor
public class PizzaGarnitureId implements Serializable {

    private Long idPizza;
    private Long idGarniture;

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;

        if (o == null || getClass() != o.getClass()) {
            return false;
        }

        PizzaGarnitureId that = (PizzaGarnitureId) o;

        return Objects.equals(idPizza, that.idPizza)
                && Objects.equals(idGarniture, that.idGarniture);
    }

    @Override
    public int hashCode() {
        return Objects.hash(idPizza, idGarniture);
    }
}