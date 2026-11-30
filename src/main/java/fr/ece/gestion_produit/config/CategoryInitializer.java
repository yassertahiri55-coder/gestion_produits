package fr.ece.gestion_produit.config;

import fr.ece.gestion_produit.Entity.Categorie;
import fr.ece.gestion_produit.repository.CategorieRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
@Order(0)
public class CategoryInitializer implements ApplicationRunner {

    private final CategorieRepository repository;

    public CategoryInitializer(CategorieRepository repository) {
        this.repository = repository;
    }

    @Override
    public void run(ApplicationArguments args) {
        List<String> categoriesInitiales = List.of(
                "Informatique",
                "Téléphonie",
                "Audio",
                "Photo",
                "Accessoires"
        );

        for (String nom : categoriesInitiales) {
            if (repository.findByNomIgnoreCase(nom).isEmpty()) {
                Categorie categorie = new Categorie();
                categorie.setNom(nom);
                repository.save(categorie);
            }
        }
    }
}
