package fr.ece.gestion_produit.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record InscriptionRequest(
        @NotBlank
                (message = "Le nom est obligatoire") String nom,
        @NotBlank
                (message = "Le prénom est obligatoire") String prenom,
        @NotBlank
                (message = "Le téléphone est obligatoire") String telephone,
        @NotBlank
                (message = "Le pays est obligatoire") String pays,
        @NotBlank
                (message = "L'email est obligatoire") @Email(message = "Email invalide") String email,
        @NotBlank
                (message = "Le mot de passe est obligatoire")
        @Size
                (min = 6, message = "6 caractères minimum") String motDePasse
) {
}