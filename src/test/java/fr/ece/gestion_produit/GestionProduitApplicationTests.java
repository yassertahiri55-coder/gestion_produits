package fr.ece.gestion_produit;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.test.web.servlet.MockMvc;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
class GestionProduitApplicationTests {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void contextLoads() {
    }

    @Test
    void openApiIsPublicAndDocumentsCategoryEndpoints() throws Exception {
        mockMvc.perform(get("/v3/api-docs"))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("/api/categories")))
                .andExpect(content().string(containsString("basicAuth")));
    }

    @Test
    void categoriesRequireAuthenticationAndAreAvailableToAdministrator() throws Exception {
        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isUnauthorized());

        String identifiants = Base64.getEncoder().encodeToString(
                "admin@gestion.com:Admin123!".getBytes(StandardCharsets.UTF_8)
        );
        mockMvc.perform(get("/api/categories")
                        .header("Authorization", "Basic " + identifiants))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("Informatique")));
    }
}
