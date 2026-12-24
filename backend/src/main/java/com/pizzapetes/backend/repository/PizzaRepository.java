
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Pizza;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.concurrent.ThreadLocalRandom;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {

    List<Pizza> findByDisponibleTrue();

    default Optional<Pizza> findRandomAvailablePizza() {
        List<Pizza> pizzas = findByDisponibleTrue();

        if (pizzas.isEmpty()) {
            return Optional.empty();
        }

        int index = ThreadLocalRandom.current().nextInt(pizzas.size());

        return Optional.of(pizzas.get(index));
    }
}
