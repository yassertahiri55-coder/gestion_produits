package fr.ece.gestion_produit.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration de Swagger / OpenAPI.
 *
 * Interface Swagger : http://localhost:8080/swagger-ui.html
 * Documentation JSON : http://localhost:8080/v3/api-docs
 *
 * Pour tester les routes protégées : bouton "Authorize" puis email + mot de passe
 * (ex. admin@gestion.com / Admin123!).
 */
@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI gestionProduitOpenApi() {
        return new OpenAPI()
                .info(new Info()
                        .title("API Gestion des produits")
                        .version("1.0")
                        .description("API REST pour gérer les produits, les catégories, les utilisateurs "
                                + "et les commandes (paiement simulé). Authentification HTTP Basic "
                                + "(email + mot de passe).")
                        .contact(new Contact().name("Yasser")))
                .components(new Components().addSecuritySchemes(
                        "basicAuth",
                        new SecurityScheme()
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("basic")
                                .description("Email et mot de passe d'un compte (USER ou ADMIN)")
                ))
                .addSecurityItem(new SecurityRequirement().addList("basicAuth"));
    }
}
