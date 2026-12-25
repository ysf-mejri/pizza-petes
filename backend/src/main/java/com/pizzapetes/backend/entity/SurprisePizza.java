
package com.pizzapetes.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
@Table(
        name = "surprise_pizza",
        uniqueConstraints = {
                @UniqueConstraint(
                        columnNames = {"utilisateur_id", "date_surprise"}
                )
        }
)
public class SurprisePizza {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "utilisateur_id", nullable = false)
    private Utilisateur utilisateur;

    @ManyToOne
    @JoinColumn(name = "pizza_id", nullable = false)
    private Pizza pizza;

    @Column(name = "date_surprise", nullable = false)
    private LocalDate dateSurprise;

    // Indique si le client a accepté la surprise
    @Column(name = "acceptee", nullable = false, columnDefinition = "boolean default false")
    private boolean acceptee = false;

    public SurprisePizza() {
    }

    public Long getId() {
        return id;
    }

    public Utilisateur getUtilisateur() {
        return utilisateur;
    }

    public void setUtilisateur(Utilisateur utilisateur) {
        this.utilisateur = utilisateur;
    }

    public Pizza getPizza() {
        return pizza;
    }

    public void setPizza(Pizza pizza) {
        this.pizza = pizza;
    }

    public LocalDate getDateSurprise() {
        return dateSurprise;
    }

    public void setDateSurprise(LocalDate dateSurprise) {
        this.dateSurprise = dateSurprise;
    }

    public boolean isAcceptee() {
        return acceptee;
    }

    public void setAcceptee(boolean acceptee) {
        this.acceptee = acceptee;
    }
}
