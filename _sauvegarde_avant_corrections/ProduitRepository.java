package fr.ece.gestion_produit.repository;

import fr.ece.gestion_produit.Entity.produits;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface ProduitRepository extends JpaRepository<produits, UUID> {

    boolean existsByCategorie_Id(UUID categorieId);

    List<produits> findAllByCategorie_Id(UUID categorieId);

    @Query(value = "select * from produits where id in (:ids) order by id for update", nativeQuery = true)
    List<produits> findAllByIdForUpdate(@Param("ids") Collection<UUID> ids);
}