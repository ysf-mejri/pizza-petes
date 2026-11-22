package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Taille;
import com.pizzapetes.backend.repository.TailleRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TailleService {

    private final TailleRepository tailleRepository;

    public TailleService(TailleRepository tailleRepository) {
        this.tailleRepository = tailleRepository;
    }

    public List<Taille> getAllTailles() {
        return tailleRepository.findAll();
    }

    public Taille getTailleById(Long id) {
        return tailleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Taille introuvable"));
    }

    public Taille saveTaille(Taille taille) {
        return tailleRepository.save(taille);
    }

    public void deleteTaille(Long id) {
        tailleRepository.deleteById(id);
    }
}
