package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Pizza;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PizzaRepository extends JpaRepository<Pizza, Long> {
}
