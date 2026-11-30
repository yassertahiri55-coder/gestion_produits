# Lancer l'application avec Docker

L'application est composée de trois services : MySQL, l'API Spring Boot et le frontend web Expo.

1. Copier `.env.example` vers `.env` et remplacer `MYSQL_ROOT_PASSWORD` par un mot de passe fort.
2. À la racine du projet, lancer :

   ```powershell
   docker compose up --build -d
   ```

3. Ouvrir le frontend sur [http://localhost:3000](http://localhost:3000). L'API est disponible sur [http://localhost:8080](http://localhost:8080).

Pour ouvrir le frontend depuis un autre appareil du réseau local, définir `EXPO_PUBLIC_API_URL` dans `.env` avec l'adresse IP du PC, par exemple `http://192.168.1.25:8080/api`, puis reconstruire le frontend :

```powershell
docker compose up --build -d frontend
```

Les données MySQL sont conservées dans le volume Docker `mysql_data`. Pour arrêter les services sans supprimer les données, lancer `docker compose down`.
