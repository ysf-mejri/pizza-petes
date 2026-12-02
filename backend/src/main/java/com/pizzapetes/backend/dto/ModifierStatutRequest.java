
package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entity.StatutCommande;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class ModifierStatutRequest {
    private StatutCommande statut;
}
