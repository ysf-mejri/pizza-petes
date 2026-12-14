package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.PizzaGarniture;
import com.pizzapetes.backend.entity.PizzaGarnitureId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PizzaGarnitureRepository
        extends JpaRepository<PizzaGarniture, PizzaGarnitureId> {
}