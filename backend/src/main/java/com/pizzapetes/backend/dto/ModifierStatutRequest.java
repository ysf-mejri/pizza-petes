
package com.pizzapetes.backend.dto;

import com.pizzapetes.backend.entity.StatutCommande;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class ModifierStatutRequest {

    private StatutCommande statut;
}
