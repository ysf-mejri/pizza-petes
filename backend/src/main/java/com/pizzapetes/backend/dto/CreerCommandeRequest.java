package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entity.MethodeCommande;

public class CreerCommandeRequest {

    private MethodeCommande methode;
    private String adresseLivraison;
    private String villeLivraison;
    private String telephoneLivraison;

    public MethodeCommande getMethode() {
        return methode;
    }

    public void setMethode(MethodeCommande methode) {
        this.methode = methode;
    }

    public String getAdresseLivraison() {
        return adresseLivraison;
    }

    public void setAdresseLivraison(String adresseLivraison) {
        this.adresseLivraison = adresseLivraison;
    }

    public String getVilleLivraison() {
        return villeLivraison;
    }

    public void setVilleLivraison(String villeLivraison) {
        this.villeLivraison = villeLivraison;
    }

    public String getTelephoneLivraison() {
        return telephoneLivraison;
    }

    public void setTelephoneLivraison(String telephoneLivraison) {
        this.telephoneLivraison = telephoneLivraison;
    }
}