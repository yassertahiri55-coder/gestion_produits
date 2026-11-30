package fr.ece.gestion_produit.repository;

import fr.ece.gestion_produit.Entity.Commande;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface CommandeRepository extends JpaRepository<Commande, UUID> {

    @EntityGraph(attributePaths = {"utilisateur", "articles"})
    List<Commande> findAllByOrderByDateCommandeDesc();
}
