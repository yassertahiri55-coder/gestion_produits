package fr.ece.gestion_produit.repository;

import fr.ece.gestion_produit.Entity.Utilisateure;
import fr.ece.gestion_produit.Entity.Utilisateure;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface UtilisateurRepository extends JpaRepository<Utilisateure, Long> {

    Optional<Utilisateure> findByEmail(String email);

    boolean existsByEmail(String email);
}