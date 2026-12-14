
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Pate;
import com.pizzapetes.backend.service.PateService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pates")
@CrossOrigin(origins = "http://localhost:3000")
public class PateController {

    private final PateService pateService;

    public PateController(PateService pateService) {
        this.pateService = pateService;
    }

    @GetMapping
    public List<Pate> getAllPates() {
        return pateService.getAllPates();
    }

    @GetMapping("/{id}")
    public Pate getPateById(@PathVariable Long id) {
        return pateService.getPateById(id);
    }

    @PostMapping
    public Pate createPate(@RequestBody Pate pate) {
        return pateService.savePate(pate);
    }

    @PutMapping("/{id}")
    public Pate updatePate(@PathVariable Long id,
                           @RequestBody Pate pate) {
        Pate pateExistante = pateService.getPateById(id);

        pateExistante.setNom(pate.getNom());
        pateExistante.setSupplement(pate.getSupplement());

        return pateService.savePate(pateExistante);
    }

    @DeleteMapping("/{id}")
    public void deletePate(@PathVariable Long id) {
        pateService.deletePate(id);
    }
}

