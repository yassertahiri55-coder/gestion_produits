
const API_URL = process.env.EXPO_PUBLIC_API_URL || 'http://10.6.25.236:8081/api';

let identifiants = null;

async function appel(chemin, options = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (identifiants) {
    headers.Authorization = identifiants;
  }
  return fetch(API_URL + chemin, { ...options, headers });
}

export function oublierIdentifiants() {
  identifiants = null;
}

export async function connexion(email, motDePasse) {
  identifiants = 'Basic ' + btoa(email + ':' + motDePasse);
  const reponse = await appel('/auth/moi');
  if (!reponse.ok) {
    identifiants = null;
    throw new Error('Email ou mot de passe incorrect');
  }
  return reponse.json();
}

export async function inscription({ prenom, nom, telephone, pays, email, motDePasse }) {
  // Pas d'identifiants ici : l'inscription est publique
  const reponse = await fetch(API_URL + '/auth/inscription', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prenom, nom, telephone, pays, email, motDePasse }),
  });
  if (!reponse.ok) {
    const erreurs = await reponse.json().catch(() => ({}));
    const message = Object.values(erreurs).join('\n') || 'Erreur ' + reponse.status;
    throw new Error(message);
  }
}

export async function listerProduits() {
  const reponse = await appel('/produits');
  if (!reponse.ok) {
    throw new Error('Erreur ' + reponse.status);
  }
  return reponse.json();
}

export async function listerCategories() {
  const reponse = await appel('/categories');
  return verifierReponse(reponse);
}

export async function creerCategorie(categorie) {
  const reponse = await appel('/categories', {
    method: 'POST',
    body: JSON.stringify(categorie),
  });
  return verifierReponse(reponse);
}

export async function modifierCategorie(id, categorie) {
  const reponse = await appel('/categories/' + encodeURIComponent(id), {
    method: 'PUT',
    body: JSON.stringify(categorie),
  });
  return verifierReponse(reponse);
}

export async function supprimerCategorie(id) {
  const reponse = await appel('/categories/' + encodeURIComponent(id), {
    method: 'DELETE',
  });
  return verifierReponse(reponse);
}

export async function listerCommandes() {
  const reponse = await appel('/commandes');
  return verifierReponse(reponse);
}

async function verifierReponse(reponse) {
  const texte = await reponse.text();
  let resultat = null;

  if (texte) {
    try {
      resultat = JSON.parse(texte);
    } catch {
      resultat = texte;
    }
  }

  if (!reponse.ok) {
    const message = typeof resultat === 'string'
      ? resultat
      : resultat?.message || resultat?.detail || resultat?.error || 'Erreur ' + reponse.status;
    throw new Error(message);
  }

  return resultat;
}

export async function creerProduit(produit) {
  const reponse = await appel('/produits', {
    method: 'POST',
    body: JSON.stringify(produit),
  });
  return verifierReponse(reponse);
}

export async function modifierProduit(id, produit) {
  const reponse = await appel('/produits/' + encodeURIComponent(id), {
    method: 'PUT',
    body: JSON.stringify(produit),
  });
  return verifierReponse(reponse);
}

export async function supprimerProduit(id) {
  const reponse = await appel('/produits/' + encodeURIComponent(id), {
    method: 'DELETE',
  });
  await verifierReponse(reponse);
}

export async function confirmerCommande(articles) {
  if (articles.length === 0) {
    throw new Error('Le panier est vide.');
  }

  const reponse = await appel('/commandes/simulees', {
    method: 'POST',
    body: JSON.stringify({
      articles: articles.map(({ produitId, quantite }) => ({
        produitId: String(produitId),
        quantite,
      })),
    }),
  });
  const resultat = await verifierReponse(reponse);

  if (
    resultat?.statut !== 'SIMULATION_CONFIRMEE'
    || !Number.isFinite(resultat.total)
    || resultat.total < 0
    || !Array.isArray(resultat.articles)
    || resultat.articles.length === 0
    || !resultat.articles.every((article) => (
      article.produitId != null
      && typeof article.nom === 'string'
      && Number.isInteger(article.quantite)
      && article.quantite > 0
      && Number.isFinite(article.prixUnitaire)
      && Number.isFinite(article.sousTotal)
      && Number.isInteger(article.quantiteRestante)
      && article.quantiteRestante >= 0
    ))
  ) {
    throw new Error('La réponse du serveur pour la commande simulée est invalide.');
  }

  return resultat;
}