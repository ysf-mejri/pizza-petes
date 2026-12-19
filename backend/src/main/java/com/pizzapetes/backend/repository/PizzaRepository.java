
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Pizza;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Optional;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {

    @Query(value = """
        SELECT *
        FROM pizza
        WHERE disponible = true
        ORDER BY RANDOM()
        LIMIT 1
        """, nativeQuery = true)
    Optional<Pizza> findRandomAvailablePizza();
}
