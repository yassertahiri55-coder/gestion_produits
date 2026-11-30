package fr.ece.gestion_produit.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import fr.ece.gestion_produit.Entity.Utilisateure;
import fr.ece.gestion_produit.dto.InscriptionRequest;
import fr.ece.gestion_produit.Entity.Role;
import fr.ece.gestion_produit.repository.UtilisateurRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@Tag(name = "Authentification", description = "Inscription et profil de l'utilisateur connecté")
@RequestMapping("/api/auth")
public class AuthController {

    private final UtilisateurRepository repository;
    private final PasswordEncoder passwordEncoder;

    public AuthController(UtilisateurRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Operation(summary = "Créer un compte utilisateur (public, sans authentification)")
    @SecurityRequirements()
    @PostMapping("/inscription")
    public ResponseEntity<?> inscription(@Valid @RequestBody InscriptionRequest request) {
        if (repository.existsByEmail(request.email())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("email", "Cet email est déjà utilisé"));
        }

        Utilisateure u = new Utilisateure();
        u.setNom(request.nom());
        u.setPrenom(request.prenom());
        u.setTelephone(request.telephone());
        u.setPays(request.pays());
        u.setEmail(request.email());
        u.setMotDePasse(passwordEncoder.encode(request.motDePasse()));
        u.setRole(Role.USER);
        repository.save(u);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of("message", "Compte créé"));
    }

    @Operation(summary = "Profil de l'utilisateur connecté")
    @GetMapping("/moi")
    public Map<String, Object> moi(Authentication authentication) {
        Utilisateure utilisateur = repository.findByEmail(authentication.getName())
                .orElseThrow(() -> new IllegalStateException("Utilisateur authentifié introuvable"));
        String role = authentication.getAuthorities().iterator().next().getAuthority();
        Map<String, Object> profil = new LinkedHashMap<>();
        profil.put("nom", utilisateur.getNom());
        profil.put("prenom", utilisateur.getPrenom());
        profil.put("telephone", utilisateur.getTelephone());
        profil.put("pays", utilisateur.getPays());
        profil.put("email", authentication.getName());
        profil.put("role", role);
        return profil;
    }
}