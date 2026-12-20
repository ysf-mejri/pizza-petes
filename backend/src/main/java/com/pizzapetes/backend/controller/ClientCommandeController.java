package com.pizzapetes.backend.controller;

import com.pizzapetes.backend.dto.CreerCommandeRequest;
import com.pizzapetes.backend.dto.CommandeCreeResponse;
import com.pizzapetes.backend.service.ClientCommandeService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/commandes")
public class ClientCommandeController {

    private final ClientCommandeService clientCommandeService;

    public ClientCommandeController(
            ClientCommandeService clientCommandeService) {
        this.clientCommandeService = clientCommandeService;
    }

    @PostMapping
    public ResponseEntity<CommandeCreeResponse> creerCommande(
            @RequestBody CreerCommandeRequest request,
            Authentication authentication) {

        String emailClient = authentication.getName();

        CommandeCreeResponse response =
                clientCommandeService.creerCommande(
                        request,
                        emailClient
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }
}
