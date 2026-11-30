package fr.ece.gestion_produit.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

public record CommandeResponse(
        UUID id,
        String emailClient,
        LocalDateTime dateCommande,
        String statut,
        BigDecimal total,
        List<ArticleCommandeResponse> articles
) {
    public record ArticleCommandeResponse(
            UUID produitId,
            String nom,
            int quantite,
            BigDecimal prixUnitaire,
            BigDecimal sousTotal
    ) {
    }
}
