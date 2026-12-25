
package com.pizzapetes.backend.dto;

import java.util.List;

public class AjouterAuPanierRequest {

    // Identifiant de la pizza
    private Long idPizza;

    // Identifiant de la taille choisie
    private Long idTaille;

    // Identifiant de la pâte choisie
    private Long idPate;

    // Identifiants des garnitures sélectionnées
    private List<Long> garnitureIds;

    // Quantité souhaitée
    private int quantite = 1;

    // Commentaire facultatif du client
    private String commentaire;

    // Indique si la pizza bénéficie de l'offre surprise
    private boolean pizzaSurprise = false;

    public AjouterAuPanierRequest() {
    }

    public Long getIdPizza() {
        return idPizza;
    }

    public void setIdPizza(Long idPizza) {
        this.idPizza = idPizza;
    }

    public Long getIdTaille() {
        return idTaille;
    }

    public void setIdTaille(Long idTaille) {
        this.idTaille = idTaille;
    }

    public Long getIdPate() {
        return idPate;
    }

    public void setIdPate(Long idPate) {
        this.idPate = idPate;
    }

    public List<Long> getGarnitureIds() {
        return garnitureIds;
    }

    public void setGarnitureIds(List<Long> garnitureIds) {
        this.garnitureIds = garnitureIds;
    }

    public int getQuantite() {
        return quantite;
    }

    public void setQuantite(int quantite) {
        this.quantite = quantite;
    }

    public String getCommentaire() {
        return commentaire;
    }

    public void setCommentaire(String commentaire) {
        this.commentaire = commentaire;
    }

    public boolean isPizzaSurprise() {
        return pizzaSurprise;
    }

    public void setPizzaSurprise(boolean pizzaSurprise) {
        this.pizzaSurprise = pizzaSurprise;
    }
}
