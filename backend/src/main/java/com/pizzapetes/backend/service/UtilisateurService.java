
package com.pizzapetes.backend.service;

import com.pizzapetes.backend.entity.Utilisateur;
import com.pizzapetes.backend.repository.UtilisateurRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UtilisateurService {

    private final UtilisateurRepository utilisateurRepository;

    public UtilisateurService(UtilisateurRepository utilisateurRepository) {
        this.utilisateurRepository = utilisateurRepository;
    }

    // Récupérer tous les utilisateurs
    public List<Utilisateur> listerUtilisateurs() {
        return utilisateurRepository.findAll();
    }

    // Modifier un utilisateur
    public Utilisateur modifierUtilisateur(Long id, Utilisateur nouvellesInformations) {

        Utilisateur utilisateur = utilisateurRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Utilisateur introuvable"));

        utilisateur.setNom(nouvellesInformations.getNom());
        utilisateur.setPrenom(nouvellesInformations.getPrenom());
        utilisateur.setEmail(nouvellesInformations.getEmail());
        utilisateur.setTelephone(nouvellesInformations.getTelephone());
        utilisateur.setAdresse(nouvellesInformations.getAdresse());
        utilisateur.setVille(nouvellesInformations.getVille());
        utilisateur.setRole(nouvellesInformations.getRole());
        utilisateur.setActif(nouvellesInformations.isActif());

        return utilisateurRepository.save(utilisateur);
    }
}
