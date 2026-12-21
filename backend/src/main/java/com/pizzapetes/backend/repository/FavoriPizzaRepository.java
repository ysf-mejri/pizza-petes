
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.FavoriPizza;
import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.entity.Pizza;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface FavoriPizzaRepository
        extends JpaRepository<FavoriPizza, Long> {

    List<FavoriPizza> findByUtilisateur(Utilisateur utilisateur);

    Optional<FavoriPizza> findByUtilisateurAndPizza(
            Utilisateur utilisateur,
            Pizza pizza
    );

    boolean existsByUtilisateurAndPizza(
            Utilisateur utilisateur,
            Pizza pizza
    );

    void deleteByUtilisateurAndPizza(
            Utilisateur utilisateur,
            Pizza pizza
    );
    void deleteByPizza_IdPizza(Long idPizza);
}
