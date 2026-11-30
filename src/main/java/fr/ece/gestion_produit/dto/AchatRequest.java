package fr.ece.gestion_produit.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record AchatRequest(
        @NotEmpty(message = "Le panier ne peut pas être vide")
        List<@Valid LigneAchatRequest> articles
) {
}
