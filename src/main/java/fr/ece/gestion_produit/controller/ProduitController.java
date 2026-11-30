package fr.ece.gestion_produit.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import fr.ece.gestion_produit.Entity.produits;
import fr.ece.gestion_produit.Entity.Categorie;
import fr.ece.gestion_produit.repository.CategorieRepository;
import fr.ece.gestion_produit.repository.ProduitRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.UUID;

@RestController
@Tag(name = "Produits", description = "Lecture : USER/ADMIN — création, modification, suppression : ADMIN")
@RequestMapping("/api/produits")

public class ProduitController {
    private final ProduitRepository repository;
    private final CategorieRepository categorieRepository;

    public ProduitController(ProduitRepository repository, CategorieRepository categorieRepository) {
        this.repository = repository;
        this.categorieRepository = categorieRepository;
    }

    @Operation(summary = "Lister les produits (filtre optionnel par catégorie)")
    @GetMapping
    public List<produits> lister(@RequestParam(required = false) UUID categorieId) {
        if (categorieId == null) {
            return repository.findAll();
        }
        return repository.findAllByCategorie_Id(categorieId);
    }

    @Operation(summary = "Obtenir un produit par son id")
    @GetMapping("/{id}")
    public ResponseEntity<produits> obtenir(@PathVariable UUID id) {
        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @Operation(summary = "Créer un produit (ADMIN)")
    @PostMapping
    public ResponseEntity<produits> creer(@Valid @RequestBody produits produit) {
        produit.setId(null);
        produit.setCategorie(resoudreCategorie(produit.getCategorie()));
        return ResponseEntity.status(HttpStatus.CREATED).body(repository.save(produit));
    }

    @Operation(summary = "Modifier un produit (ADMIN)")
    @PutMapping("/{id}")
    public ResponseEntity<produits> modifier(@PathVariable UUID id, @Valid @RequestBody produits produit) {
        return repository.findById(id)
                .map(existant -> {
                    existant.setNom(produit.getNom());
                    existant.setDescription(produit.getDescription());
                    existant.setImage(produit.getImage());
                    existant.setPrix(produit.getPrix());
                    existant.setQuantite(produit.getQuantite());
                    existant.setCategorie(resoudreCategorie(produit.getCategorie()));
                    return ResponseEntity.ok(repository.save(existant));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    private Categorie resoudreCategorie(Categorie categorie) {
        if (categorie == null || categorie.getId() == null) {
            return null;
        }
        return categorieRepository.findById(categorie.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.BAD_REQUEST, "Catégorie introuvable"));
    }

    @Operation(summary = "Supprimer un produit (ADMIN)")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable UUID id) {
        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        repository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}