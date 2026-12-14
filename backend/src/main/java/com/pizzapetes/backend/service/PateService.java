package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Pate;
import com.pizzapetes.backend.repository.PateRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class PateService {

    private final PateRepository pateRepository;

    public PateService(PateRepository pateRepository) {
        this.pateRepository = pateRepository;
    }

    public List<Pate> getAllPates() {
        return pateRepository.findAll();
    }

    public Pate getPateById(Long id) {
        return pateRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Pâte introuvable"));
    }

    public Pate savePate(Pate pate) {
        return pateRepository.save(pate);
    }

    public void deletePate(Long id) {
        pateRepository.deleteById(id);
    }
}
