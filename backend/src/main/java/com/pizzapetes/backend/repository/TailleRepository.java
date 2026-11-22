package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Taille;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TailleRepository extends JpaRepository<Taille, Long> {
}
