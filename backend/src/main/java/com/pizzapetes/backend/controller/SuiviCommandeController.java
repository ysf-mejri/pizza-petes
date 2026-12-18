package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.SuiviCommandeResponse;
import com.pizzapetes.backend.service.SuiviCommandeService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/commandes")
public class SuiviCommandeController {

    private final SuiviCommandeService service;

    public SuiviCommandeController(SuiviCommandeService service) {
        this.service = service;
    }

    @GetMapping("/{id}/statut")
    public SuiviCommandeResponse getStatut(@PathVariable Long id) {
        return service.getStatut(id);
    }
}