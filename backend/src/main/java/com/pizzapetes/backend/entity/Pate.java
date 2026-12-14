
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "pates")
public class Pate {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pate")
    private Long idPate;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal supplement;

    public Pate() {
    }

    public Long getIdPate() {
        return idPate;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public BigDecimal getSupplement() {
        return supplement;
    }

    public void setSupplement(BigDecimal supplement) {
        this.supplement = supplement;
    }
}
