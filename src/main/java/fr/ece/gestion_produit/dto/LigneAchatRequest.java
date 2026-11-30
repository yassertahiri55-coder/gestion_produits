package fr.ece.gestion_produit.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

import java.util.UUID;

public record LigneAchatRequest(
        @NotNull(message = "L'identifiant du produit est obligatoire")
        UUID produitId,
        @NotNull(message = "La quantité est obligatoire")
        @Min(value = 1, message = "La quantité doit être au moins égale à 1")
        Integer quantite
) {
}
