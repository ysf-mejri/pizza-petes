
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Pizza;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PizzaRepository extends JpaRepository<Pizza, Long> {

    // Récupérer uniquement les pizzas disponibles
    List<Pizza> findByDisponibleTrue();
}
