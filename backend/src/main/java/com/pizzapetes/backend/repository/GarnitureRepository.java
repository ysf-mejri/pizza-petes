package com.pizzapetes.backend.repository;

import com.pizzapetes.backend.entity.Garniture;
import org.springframework.data.jpa.repository.JpaRepository;

public interface GarnitureRepository extends JpaRepository<Garniture, Long> {
}
