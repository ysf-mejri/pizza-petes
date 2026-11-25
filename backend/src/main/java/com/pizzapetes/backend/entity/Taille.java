
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "tailles")
public class Taille {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_taille")
    private Long idTaille;

    @Column(nullable = false)
    private String nom;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal diametre;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal supplement;

    public Taille() {
    }

    public Long getIdTaille() {
        return idTaille;
    }

    public String getNom() {
        return nom;
    }

    public void setNom(String nom) {
        this.nom = nom;
    }

    public BigDecimal getDiametre() {
        return diametre;
    }

    public void setDiametre(BigDecimal diametre) {
        this.diametre = diametre;
    }

    public BigDecimal getSupplement() {
        return supplement;
    }

    public void setSupplement(BigDecimal supplement) {
        this.supplement = supplement;
    }
}
