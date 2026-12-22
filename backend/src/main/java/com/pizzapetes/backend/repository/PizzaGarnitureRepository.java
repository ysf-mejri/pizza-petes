
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.PizzaGarniture;
import com.pizzapetes.backend.entity.PizzaGarnitureId;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PizzaGarnitureRepository
        extends JpaRepository<PizzaGarniture, PizzaGarnitureId> {

    List<PizzaGarniture> findByPizza_IdPizza(Long idPizza);
}
