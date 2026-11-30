package fr.ece.gestion_produit.repository;

import fr.ece.gestion_produit.Entity.Categorie;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CategorieRepository extends JpaRepository<Categorie, UUID> {

    List<Categorie> findAllByOrderByNomAsc();

    Optional<Categorie> findByNomIgnoreCase(String nom);

    boolean existsByNomIgnoreCaseAndIdNot(String nom, UUID id);
}
