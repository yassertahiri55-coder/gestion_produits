package fr.ece.gestion_produit.config;

import fr.ece.gestion_produit.Entity.Role;
import fr.ece.gestion_produit.Entity.Utilisateure;
import fr.ece.gestion_produit.repository.UtilisateurRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminAccountInitializer implements ApplicationRunner {

    private static final String ADMIN_EMAIL = "admin@gestion.com";
    private static final String ADMIN_PASSWORD = "Admin123!";

    private final UtilisateurRepository repository;
    private final PasswordEncoder passwordEncoder;

    public AdminAccountInitializer(UtilisateurRepository repository, PasswordEncoder passwordEncoder) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        if (repository.existsByEmail(ADMIN_EMAIL)) {
            return;
        }

        Utilisateure admin = new Utilisateure();
        admin.setNom("Administrateur");
        admin.setPrenom("Principal");
        admin.setTelephone("N/A");
        admin.setPays("N/A");
        admin.setEmail(ADMIN_EMAIL);
        admin.setMotDePasse(passwordEncoder.encode(ADMIN_PASSWORD));
        admin.setRole(Role.ADMIN);
        repository.save(admin);
    }
}
