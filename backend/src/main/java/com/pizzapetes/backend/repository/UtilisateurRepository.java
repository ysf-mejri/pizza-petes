package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Utilisateur;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface UtilisateurRepository
        extends JpaRepository<Utilisateur, Long> {
}