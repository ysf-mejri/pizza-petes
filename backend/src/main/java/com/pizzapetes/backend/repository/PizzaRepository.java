
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Pizza;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {

    // Récupérer uniquement les pizzas disponibles
    List<Pizza> findByDisponibleTrue();
}
