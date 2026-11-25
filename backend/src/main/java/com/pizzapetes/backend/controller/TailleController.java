
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Taille;
import com.pizzapetes.backend.service.TailleService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tailles")
@CrossOrigin(origins = "http://localhost:3000")
public class TailleController {

    private final TailleService tailleService;

    public TailleController(TailleService tailleService) {
        this.tailleService = tailleService;
    }

    // READ : afficher toutes les tailles
    @GetMapping
    public List<Taille> getAllTailles() {
        return tailleService.getAllTailles();
    }

    // READ : afficher une taille par son ID
    @GetMapping("/{id}")
    public Taille getTailleById(@PathVariable Long id) {
        return tailleService.getTailleById(id);
    }

    // CREATE : ajouter une taille
    @PostMapping
    public Taille createTaille(@RequestBody Taille taille) {
        return tailleService.saveTaille(taille);
    }

    // UPDATE : modifier une taille
    @PutMapping("/{id}")
    public Taille updateTaille(
            @PathVariable Long id,
            @RequestBody Taille taille) {

        Taille tailleExistante = tailleService.getTailleById(id);

        tailleExistante.setNom(taille.getNom());
        tailleExistante.setDiametre(taille.getDiametre());
        tailleExistante.setSupplement(taille.getSupplement());

        return tailleService.saveTaille(tailleExistante);
    }

    // DELETE : supprimer une taille
    @DeleteMapping("/{id}")
    public void deleteTaille(@PathVariable Long id) {
        tailleService.deleteTaille(id);
    }
}
