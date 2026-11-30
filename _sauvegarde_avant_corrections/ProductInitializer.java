package fr.ece.gestion_produit.config;

import fr.ece.gestion_produit.Entity.produits;
import fr.ece.gestion_produit.repository.CategorieRepository;
import fr.ece.gestion_produit.repository.ProduitRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@Order(1)
public class ProductInitializer implements ApplicationRunner {

    private final ProduitRepository repository;
    private final CategorieRepository categorieRepository;

    public ProductInitializer(ProduitRepository repository, CategorieRepository categorieRepository) {
        this.repository = repository;
        this.categorieRepository = categorieRepository;
    }

    @Override
    public void run(ApplicationArguments args) {
        List<produits> echantillons = List.of(
                produit("Ordinateur portable", "Ordinateur performant pour le travail, les études et le multimédia.",
                        "https://images.unsplash.com/photo-1496181133206-80ce9b88a853", new BigDecimal("799.99"), 12, "Informatique"),
                produit("Smartphone", "Smartphone 5G avec appareil photo haute résolution et autonomie longue durée.",
                        "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9", new BigDecimal("499.99"), 20, "Téléphonie"),
                produit("Casque audio", "Casque sans fil avec réduction active du bruit.",
                        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e", new BigDecimal("129.90"), 18, "Audio"),
                produit("Montre connectée", "Montre intelligente avec suivi d'activité, notifications et GPS.",
                        "https://images.unsplash.com/photo-1523275335684-37898b6baf30", new BigDecimal("189.50"), 15, "Accessoires"),
                produit("Appareil photo", "Appareil photo numérique compact pour les photos et vidéos en haute qualité.",
                        "https://images.unsplash.com/photo-1516035069371-29a1b244cc32", new BigDecimal("649.00"), 8, "Photo"),
                produit("Tablette tactile", "Tablette légère idéale pour la lecture, les jeux et la bureautique.",
                        "https://images.unsplash.com/photo-1561154464-82e9adf32764", new BigDecimal("329.99"), 14, "Informatique"),
                produit("Clavier mécanique", "Clavier mécanique rétroéclairé avec touches réactives.",
                        "https://images.unsplash.com/photo-1587829741301-dc798b83add3", new BigDecimal("89.90"), 25, "Accessoires"),
                produit("Souris sans fil", "Souris ergonomique silencieuse avec plusieurs niveaux de précision.",
                        "https://images.unsplash.com/photo-1527864550417-7fd91fc51a46", new BigDecimal("39.99"), 30, "Accessoires")
        );

        for (produits produit : echantillons) {
            produits existant = repository.findAll().stream()
                    .filter(element -> element.getNom().equalsIgnoreCase(produit.getNom()))
                    .findFirst()
                    .orElse(null);
            if (existant == null) {
                repository.save(produit);
            } else if (existant.getCategorie() == null) {
                existant.setCategorie(produit.getCategorie());
                repository.save(existant);
            }
        }
    }

    private produits produit(String nom, String description, String image, BigDecimal prix, int quantite, String nomCategorie) {
        produits produit = new produits();
        produit.setNom(nom);
        produit.setDescription(description);
        produit.setImage(image);
        produit.setPrix(prix);
        produit.setQuantite(quantite);
        produit.setCategorie(categorieRepository.findByNomIgnoreCase(nomCategorie)
                .orElseThrow(() -> new IllegalStateException("Catégorie initiale introuvable : " + nomCategorie)));
        return produit;
    }
}
