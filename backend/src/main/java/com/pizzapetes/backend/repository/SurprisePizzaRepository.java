
package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.SurprisePizza;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.Optional;

public interface SurprisePizzaRepository
        extends JpaRepository<SurprisePizza, Long> {

    Optional<SurprisePizza> findByUtilisateur_IdUtilisateurAndDateSurprise(
            Long idUtilisateur,
            LocalDate dateSurprise
    );
}
