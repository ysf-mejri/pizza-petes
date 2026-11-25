//UtilisateurAdminDTO sert à transmettre les informations utiles sur un utilisateur sans exposer son mot de passe.
package com.pizzapetes.backend.dto;
// DTO : objet utilisé pour transférer uniquement les données nécessaires
// entre le backend et le frontend React.


public record UtilisateurAdminDTO(
        Long id,
        String nom,
        String prenom,
        String email,
        String role,
        boolean actif
) {
}
