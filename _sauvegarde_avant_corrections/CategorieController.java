package fr.ece.gestion_produit.controller;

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
@RequestMapping("/api/categories")
public class CategorieController {

    private final CategorieRepository categorieRepository;
    private final ProduitRepository produitRepository;

    public CategorieController(CategorieRepository categorieRepository, ProduitRepository produitRepository) {
        this.categorieRepository = categorieRepository;
        this.produitRepository = produitRepository;
    }

    @GetMapping
    public List<Categorie> lister() {
        return categorieRepository.findAllByOrderByNomAsc();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Categorie> obtenir(@PathVariable UUID id) {
        return categorieRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Categorie> creer(@Valid @RequestBody Categorie categorie) {
        if (categorieRepository.findByNomIgnoreCase(categorie.getNom().trim()).isPresent()) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette catégorie existe déjà");
        }
        categorie.setId(null);
        categorie.setNom(categorie.getNom().trim());
        return ResponseEntity.status(HttpStatus.CREATED).body(categorieRepository.save(categorie));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Categorie> modifier(@PathVariable UUID id, @Valid @RequestBody Categorie categorie) {
        return categorieRepository.findById(id)
                .map(existante -> {
                    String nom = categorie.getNom().trim();
                    if (categorieRepository.existsByNomIgnoreCaseAndIdNot(nom, id)) {
                        throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette catégorie existe déjà");
                    }
                    existante.setNom(nom);
                    existante.setDescription(categorie.getDescription());
                    return ResponseEntity.ok(categorieRepository.save(existante));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> supprimer(@PathVariable UUID id) {
        if (!categorieRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        if (produitRepository.existsByCategorie_Id(id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Impossible de supprimer une catégorie utilisée par un produit"
            );
        }
        categorieRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
