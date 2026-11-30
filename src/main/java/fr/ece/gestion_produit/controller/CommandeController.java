package fr.ece.gestion_produit.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import fr.ece.gestion_produit.Entity.Commande;
import fr.ece.gestion_produit.Entity.LigneCommande;
import fr.ece.gestion_produit.Entity.produits;
import fr.ece.gestion_produit.Entity.Utilisateure;
import fr.ece.gestion_produit.dto.AchatRequest;
import fr.ece.gestion_produit.dto.CommandeResponse;
import fr.ece.gestion_produit.dto.LigneAchatRequest;
import fr.ece.gestion_produit.repository.CommandeRepository;
import fr.ece.gestion_produit.repository.ProduitRepository;
import fr.ece.gestion_produit.repository.UtilisateurRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

@RestController
@Tag(name = "Commandes", description = "Achat simulé et historique des commandes")
@RequestMapping("/api/commandes")
public class CommandeController {

    private final ProduitRepository produitRepository;
    private final CommandeRepository commandeRepository;
    private final UtilisateurRepository utilisateurRepository;

    public CommandeController(
            ProduitRepository produitRepository,
            CommandeRepository commandeRepository,
            UtilisateurRepository utilisateurRepository
    ) {
        this.produitRepository = produitRepository;
        this.commandeRepository = commandeRepository;
        this.utilisateurRepository = utilisateurRepository;
    }

    @Operation(summary = "Passer une commande avec paiement simulé (USER/ADMIN)")
    @PostMapping("/simulees")
    @Transactional
    public ResponseEntity<Map<String, Object>> confirmerPaiementSimule(
            @Valid @RequestBody AchatRequest request,
            Authentication authentication
    ) {
        Map<UUID, Long> quantitesDemandees = new LinkedHashMap<>();
        for (LigneAchatRequest article : request.articles()) {
            quantitesDemandees.merge(article.produitId(), article.quantite().longValue(), Long::sum);
        }

        List<produits> produitsVerrouilles = produitRepository.findAllByIdForUpdate(quantitesDemandees.keySet());
        Map<UUID, produits> produitsParId = produitsVerrouilles.stream()
                .collect(Collectors.toMap(produits::getId, produit -> produit));

        if (produitsParId.size() != quantitesDemandees.size()) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Un ou plusieurs produits sont introuvables");
        }

        BigDecimal total = BigDecimal.ZERO;
        List<ArticleConfirmee> articlesConfirmes = new ArrayList<>();
        for (Map.Entry<UUID, Long> demande : quantitesDemandees.entrySet()) {
            produits produit = produitsParId.get(demande.getKey());
            long quantiteDemandee = demande.getValue();
            if (produit.getQuantite() < quantiteDemandee) {
                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Stock insuffisant pour le produit : " + produit.getNom()
                );
            }

            int quantite = (int) quantiteDemandee;
            BigDecimal sousTotal = produit.getPrix().multiply(BigDecimal.valueOf(quantite));
            total = total.add(sousTotal);
            produit.setQuantite(produit.getQuantite() - quantite);
            articlesConfirmes.add(new ArticleConfirmee(
                    produit.getId(),
                    produit.getNom(),
                    quantite,
                    produit.getPrix(),
                    sousTotal,
                    produit.getQuantite()
            ));
        }

        Utilisateure client = utilisateurRepository.findByEmail(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Utilisateur introuvable"));
        Commande commande = new Commande();
        commande.setUtilisateur(client);
        commande.setDateCommande(LocalDateTime.now());
        commande.setTotal(total);
        commande.setStatut("CONFIRMEE_SIMULATION");
        for (ArticleConfirmee article : articlesConfirmes) {
            LigneCommande ligne = new LigneCommande();
            ligne.setProduitId(article.produitId());
            ligne.setNomProduit(article.nom());
            ligne.setQuantite(article.quantite());
            ligne.setPrixUnitaire(article.prixUnitaire());
            ligne.setSousTotal(article.sousTotal());
            commande.ajouterArticle(ligne);
        }

        produitRepository.saveAll(produitsVerrouilles);
        commandeRepository.save(commande);
        return ResponseEntity.ok(Map.of(
                "commandeId", commande.getId(),
                "statut", "SIMULATION_CONFIRMEE",
                "message", "Paiement simulé confirmé. Aucun paiement réel n'a été effectué.",
                "total", total,
                "articles", articlesConfirmes
        ));
    }

    @Operation(summary = "Lister toutes les commandes (ADMIN)")
    @GetMapping
    @Transactional(readOnly = true)
    public List<CommandeResponse> listerCommandes() {
        return commandeRepository.findAllByOrderByDateCommandeDesc().stream()
                .map(commande -> new CommandeResponse(
                        commande.getId(),
                        commande.getUtilisateur().getEmail(),
                        commande.getDateCommande(),
                        commande.getStatut(),
                        commande.getTotal(),
                        commande.getArticles().stream()
                                .map(article -> new CommandeResponse.ArticleCommandeResponse(
                                        article.getProduitId(),
                                        article.getNomProduit(),
                                        article.getQuantite(),
                                        article.getPrixUnitaire(),
                                        article.getSousTotal()
                                ))
                                .toList()
                ))
                .toList();
    }

    public record ArticleConfirmee(
            UUID produitId,
            String nom,
            int quantite,
            BigDecimal prixUnitaire,
            BigDecimal sousTotal,
            int quantiteRestante
    ) {
    }
}
