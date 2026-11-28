package com.pizzapetes.backend.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;
import java.math.BigDecimal;

@Getter
@Setter
public class PizzaRequest {

    @NotBlank(message = "Le nom est obligatoire.")
    @Size(min = 3, max = 50, message = "Le nom doit contenir entre 3 et 50 caractères.")
    private String nom;

    @Size(max = 200, message = "La description ne doit pas dépasser 200 caractères.")
    private String description;

    @NotNull(message = "Le prix est obligatoire.")
    @DecimalMin(value = "0.01", message = "Le prix doit être un nombre supérieur à 0.")
    @Digits(integer = 8, fraction = 2, message = "Le prix accepte au maximum 2 décimales.")
    private BigDecimal prix;
}