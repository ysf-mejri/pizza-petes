
package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entity.Role;

public record UtilisateurResponse(
        Long idUtilisateur,
        String nom,
        String prenom,
        String email,
        String telephone,
        String adresse,
        String ville,
        Role role,
        boolean actif
) {
}
