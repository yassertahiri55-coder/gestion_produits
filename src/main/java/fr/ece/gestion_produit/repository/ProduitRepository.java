package fr.ece.gestion_produit.repository;

import fr.ece.gestion_produit.Entity.produits;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProduitRepository extends JpaRepository<produits, UUID> {

    boolean existsByCategorie_Id(UUID categorieId);

    List<produits> findAllByCategorie_Id(UUID categorieId);

    Optional<produits> findFirstByNomIgnoreCase(String nom);

    // Requête JPQL (et non SQL natif) : Hibernate convertit correctement les UUID
    // stockés en BINARY(16) dans MySQL. Le verrou PESSIMISTIC_WRITE génère un "SELECT ... FOR UPDATE".
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from produits p where p.id in :ids order by p.id")
    List<produits> findAllByIdForUpdate(@Param("ids") Collection<UUID> ids);
}
