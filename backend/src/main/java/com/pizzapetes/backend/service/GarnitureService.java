package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Garniture;
import com.pizzapetes.backend.repository.GarnitureRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class GarnitureService {

    private final GarnitureRepository garnitureRepository;

    public GarnitureService(GarnitureRepository garnitureRepository) {
        this.garnitureRepository = garnitureRepository;
    }

    public List<Garniture> getAllGarnitures() {
        return garnitureRepository.findAll();
    }

    public Garniture getGarnitureById(Long id) {
        return garnitureRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Garniture introuvable"));
    }

    public Garniture saveGarniture(Garniture garniture) {
        return garnitureRepository.save(garniture);
    }

    public void deleteGarniture(Long id) {
        garnitureRepository.deleteById(id);
    }
}
