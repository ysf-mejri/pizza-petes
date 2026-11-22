
package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.entity.Garniture;
import com.pizzapetes.backend.service.GarnitureService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/garnitures")
@CrossOrigin(origins = "http://localhost:3000")
public class GarnitureController {

    private final GarnitureService garnitureService;

    public GarnitureController(GarnitureService garnitureService) {
        this.garnitureService = garnitureService;
    }

    @GetMapping
    public List<Garniture> getAllGarnitures() {
        return garnitureService.getAllGarnitures();
    }

    @GetMapping("/{id}")
    public Garniture getGarnitureById(@PathVariable Long id) {
        return garnitureService.getGarnitureById(id);
    }

    @PostMapping
    public Garniture createGarniture(@RequestBody Garniture garniture) {
        return garnitureService.saveGarniture(garniture);
    }

    @PutMapping("/{id}")
    public Garniture updateGarniture(@PathVariable Long id,
                                     @RequestBody Garniture garniture) {
        Garniture garnitureExistante =
                garnitureService.getGarnitureById(id);

        garnitureExistante.setNom(garniture.getNom());
        garnitureExistante.setPrix(garniture.getPrix());
        garnitureExistante.setDisponible(garniture.isDisponible());

        return garnitureService.saveGarniture(garnitureExistante);
    }

    @DeleteMapping("/{id}")
    public void deleteGarniture(@PathVariable Long id) {
        garnitureService.deleteGarniture(id);
    }
}
