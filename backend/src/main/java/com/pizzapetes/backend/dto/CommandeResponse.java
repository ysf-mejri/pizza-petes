package com.pizzapetes.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Getter
@AllArgsConstructor
public class CommandeResponse {
    private Long idCommande;
    private String client;
    private String email;
    private LocalDateTime dateCommande;
    private String methode;
    private String statut;
    private BigDecimal total;
}