import { useState } from 'react';
import { Alert } from 'react-native';
import {
  creerProduit,
  creerCategorie,
  confirmerCommande,
  listerCategories,
  listerCommandes,
  listerProduits,
  modifierCategorie,
  modifierProduit,
  oublierIdentifiants,
  supprimerCategorie,
  supprimerProduit,
} from './api';
import LoginScreen from './components/login';
import RegisterScreen from './components/register';
import ProductListScreen from './components/produitsliste';

export default function App() {
  const [utilisateur, setUtilisateur] = useState(null);
  const [produits, setProduits] = useState([]);
  const [categories, setCategories] = useState([]);
  const [inscriptionOuverte, setInscriptionOuverte] = useState(false);

  async function apresConnexion(moi) {
    try {
      const [listeProduits, listeCategories] = await Promise.all([
        listerProduits(),
        listerCategories(),
      ]);
      setProduits(listeProduits);
      setCategories(listeCategories);
      setUtilisateur(moi);
    } catch (erreur) {
      Alert.alert('Erreur', erreur.message);
    }
  }

  async function ajouterProduit(produit) {
    const nouveauProduit = await creerProduit(produit);
    if (nouveauProduit?.id != null) {
      setProduits((actuels) => [nouveauProduit, ...actuels]);
      return;
    }
    setProduits(await listerProduits());
  }

  async function mettreAJourProduit(id, modifications) {
    const produitMisAJour = await modifierProduit(id, modifications);
    setProduits((actuels) => actuels.map((produit) => (
      String(produit.id) === String(id)
        ? { ...produit, ...modifications, ...(produitMisAJour || {}) }
        : produit
    )));
  }

  async function retirerProduit(id) {
    await supprimerProduit(id);
    setProduits((actuels) => actuels.filter((produit) => String(produit.id) !== String(id)));
  }

  async function ajouterCategorie(categorie) {
    const nouvelleCategorie = await creerCategorie(categorie);
    setCategories((actuelles) => [...actuelles, nouvelleCategorie]
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr')));
  }

  async function mettreAJourCategorie(id, modifications) {
    const categorieMiseAJour = await modifierCategorie(id, modifications);
    setCategories((actuelles) => actuelles
      .map((categorie) => (String(categorie.id) === String(id) ? categorieMiseAJour : categorie))
      .sort((a, b) => a.nom.localeCompare(b.nom, 'fr')));
    setProduits((actuels) => actuels.map((produit) => (
      String(produit.categorie?.id) === String(id)
        ? { ...produit, categorie: categorieMiseAJour }
        : produit
    )));
  }

  async function retirerCategorie(id) {
    await supprimerCategorie(id);
    setCategories((actuelles) => actuelles.filter((categorie) => String(categorie.id) !== String(id)));
  }

  async function confirmerAchat(articles) {
    const confirmation = await confirmerCommande(articles);
    const quantitesRestantes = new Map(
      confirmation.articles.map((article) => [String(article.produitId), article.quantiteRestante]),
    );
    setProduits((actuels) => actuels.map((produit) => (
      quantitesRestantes.has(String(produit.id))
        ? { ...produit, quantite: quantitesRestantes.get(String(produit.id)) }
        : produit
    )));
    return confirmation;
  }

  function deconnexion() {
    oublierIdentifiants();
    setUtilisateur(null);
    setProduits([]);
    setCategories([]);
  }

  if (!utilisateur) {
    if (inscriptionOuverte) {
      return <RegisterScreen onRetour={() => setInscriptionOuverte(false)} />;
    }
    return (
      <LoginScreen
        onConnecte={apresConnexion}
        onInscription={() => setInscriptionOuverte(true)}
      />
    );
  }

  return (
    <ProductListScreen
      utilisateur={utilisateur}
      produits={produits}
      categories={categories}
      onDeconnexion={deconnexion}
      onAjouterProduit={ajouterProduit}
      onAjouterCategorie={ajouterCategorie}
      onModifierCategorie={mettreAJourCategorie}
      onSupprimerCategorie={retirerCategorie}
      onModifierProduit={mettreAJourProduit}
      onSupprimerProduit={retirerProduit}
      onConfirmerCommande={confirmerAchat}
      onListerCommandes={listerCommandes}
    />
  );
}