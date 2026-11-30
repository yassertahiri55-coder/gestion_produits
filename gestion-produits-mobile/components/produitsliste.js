import { useState } from 'react';
import {
  Alert,
  FlatList,
  Image,
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import ProductCard from './produitsacrd';

const formulaireVide = { nom: '', description: '', prix: '', quantite: '', image: '', categorieId: '' };

export default function ProductListScreen({
  utilisateur,
  produits,
  categories,
  onDeconnexion,
  onAjouterProduit,
  onAjouterCategorie,
  onModifierCategorie,
  onSupprimerCategorie,
  onModifierProduit,
  onSupprimerProduit,
  onConfirmerCommande,
  onListerCommandes,
}) {
  const { width } = useWindowDimensions();
  const modeAdmin = String(utilisateur.role || '').toUpperCase().includes('ADMIN');
  const [vueAdmin, setVueAdmin] = useState('produits');
  const [categorieFiltre, setCategorieFiltre] = useState('');
  const [categorieFormulaireOuvert, setCategorieFormulaireOuvert] = useState(false);
  const [categorieEnEdition, setCategorieEnEdition] = useState(null);
  const [valeursCategorie, setValeursCategorie] = useState({ nom: '', description: '' });
  const [commandes, setCommandes] = useState([]);
  const [chargementCommandes, setChargementCommandes] = useState(false);
  const [formulaireOuvert, setFormulaireOuvert] = useState(false);
  const [produitEnEdition, setProduitEnEdition] = useState(null);
  const [valeurs, setValeurs] = useState(formulaireVide);
  const [choixImageEnCours, setChoixImageEnCours] = useState(false);
  const [suppressionConfirmee, setSuppressionConfirmee] = useState(null);
  const [operationEnCours, setOperationEnCours] = useState(false);
  const [panierOuvert, setPanierOuvert] = useState(false);
  const [panier, setPanier] = useState([]);
  const [commandeConfirmee, setCommandeConfirmee] = useState(null);
  const [commandeEnCours, setCommandeEnCours] = useState(false);
  const nombreArticlesPanier = panier.reduce((total, article) => total + article.quantite, 0);
  const totalPanier = panier.reduce(
    (total, article) => total + Number(article.produit.prix) * article.quantite,
    0,
  );
  const afficherCommandes = modeAdmin && vueAdmin === 'commandes';
  const afficherCategories = modeAdmin && vueAdmin === 'categories';
  const colonnes = afficherCommandes || afficherCategories ? 1 : width >= 1120 ? 3 : width >= 720 ? 2 : 1;
  const produitsAffiches = categorieFiltre
    ? produits.filter((produit) => String(produit.categorie?.id || '') === categorieFiltre)
    : produits;

  async function ouvrirCommandes() {
    setVueAdmin('commandes');
    setChargementCommandes(true);
    try {
      setCommandes(await onListerCommandes());
    } catch (erreur) {
      Alert.alert('Erreur', erreur.message || 'Impossible de charger les commandes.');
    } finally {
      setChargementCommandes(false);
    }
  }

  function ouvrirCreationCategorie() {
    setCategorieEnEdition(null);
    setValeursCategorie({ nom: '', description: '' });
    setCategorieFormulaireOuvert(true);
  }

  function ouvrirModificationCategorie(categorie) {
    setCategorieEnEdition(categorie);
    setValeursCategorie({
      nom: categorie.nom || '',
      description: categorie.description || '',
    });
    setCategorieFormulaireOuvert(true);
  }

  async function enregistrerCategorie() {
    const nom = valeursCategorie.nom.trim();
    if (!nom) {
      Alert.alert('Champ requis', 'Saisissez le nom de la catégorie.');
      return;
    }

    setOperationEnCours(true);
    try {
      const donnees = { nom, description: valeursCategorie.description.trim() };
      if (categorieEnEdition) {
        await onModifierCategorie(categorieEnEdition.id, donnees);
      } else {
        await onAjouterCategorie(donnees);
      }
      setCategorieFormulaireOuvert(false);
    } catch (erreur) {
      Alert.alert('Erreur', erreur.message || 'Impossible d’enregistrer la catégorie.');
    } finally {
      setOperationEnCours(false);
    }
  }

  function confirmerSuppressionCategorie(categorie) {
    Alert.alert(
      'Supprimer la catégorie ?',
      `« ${categorie.nom} » sera supprimée si aucun produit ne l’utilise.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Supprimer',
          style: 'destructive',
          onPress: async () => {
            try {
              await onSupprimerCategorie(categorie.id);
            } catch (erreur) {
              Alert.alert('Erreur', erreur.message || 'Impossible de supprimer la catégorie.');
            }
          },
        },
      ],
    );
  }

  function ajouterAuPanier(produit) {
    const articleExistant = panier.find((article) => String(article.produit.id) === String(produit.id));
    if (articleExistant && articleExistant.quantite >= Number(produit.quantite)) {
      Alert.alert('Stock insuffisant', 'Vous avez déjà ajouté tout le stock disponible.');
      return;
    }

    setPanier((articles) => articleExistant
      ? articles.map((article) => (
        String(article.produit.id) === String(produit.id)
          ? { ...article, produit, quantite: article.quantite + 1 }
          : article
      ))
      : [...articles, { produit, quantite: 1 }]);
  }

  function changerQuantitePanier(produitId, increment) {
    const article = panier.find((element) => String(element.produit.id) === String(produitId));
    if (!article) return;

    const quantite = article.quantite + increment;
    if (quantite > Number(article.produit.quantite)) {
      Alert.alert('Stock insuffisant', 'La quantité demandée dépasse le stock disponible.');
      return;
    }

    setPanier((articles) => articles.flatMap((element) => {
      if (String(element.produit.id) !== String(produitId)) return [element];
      return quantite <= 0 ? [] : [{ ...element, quantite }];
    }));
  }

  async function confirmerPaiementSimule() {
    if (panier.length === 0 || commandeEnCours) return;

    setCommandeEnCours(true);
    try {
      const confirmation = await onConfirmerCommande(panier.map((article) => ({
        produitId: article.produit.id,
        quantite: article.quantite,
      })));
      setPanier([]);
      setCommandeConfirmee(confirmation);
    } catch (erreur) {
      Alert.alert('Commande impossible', erreur.message || 'Impossible de confirmer la commande.');
    } finally {
      setCommandeEnCours(false);
    }
  }

  function fermerPanier() {
    setPanierOuvert(false);
    setCommandeConfirmee(null);
  }

  function ouvrirCreation() {
    setProduitEnEdition(null);
    setValeurs({
      ...formulaireVide,
      categorieId: categorieFiltre || '',
    });
    setFormulaireOuvert(true);
  }

  function ouvrirModification(produit) {
    setProduitEnEdition(produit);
    setValeurs({
      nom: produit.nom || '',
      description: produit.description || '',
      prix: String(produit.prix ?? ''),
      quantite: String(produit.quantite ?? ''),
      image: produit.image || '',
      categorieId: produit.categorie?.id ? String(produit.categorie.id) : '',
    });
    setFormulaireOuvert(true);
  }

  async function choisirImage() {
    if (choixImageEnCours) return;

    setChoixImageEnCours(true);
    try {
      const resultat = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.65,
        base64: true,
      });
      if (resultat.canceled) return;

      const imageChoisie = resultat.assets[0];
      if (!imageChoisie.base64) {
        throw new Error('Impossible de lire cette image. Choisissez un autre fichier.');
      }
      if (imageChoisie.base64.length > 3_500_000) {
        throw new Error('Image trop volumineuse après compression. Choisissez une image plus petite.');
      }
      const typeImage = imageChoisie.mimeType || 'image/jpeg';
      setValeurs((actuelles) => ({
        ...actuelles,
        image: `data:${typeImage};base64,${imageChoisie.base64}`,
      }));
    } catch (erreur) {
      Alert.alert('Image non ajoutée', erreur.message || 'Impossible de sélectionner cette image.');
    } finally {
      setChoixImageEnCours(false);
    }
  }

  async function enregistrerProduit() {
    const nom = valeurs.nom.trim();
    const prix = Number(valeurs.prix);
    const quantite = Number(valeurs.quantite);

    if (!nom || valeurs.prix.trim() === '' || valeurs.quantite.trim() === '') {
      Alert.alert('Champs requis', 'Renseignez le nom, le prix et la quantité.');
      return;
    }
    if (!valeurs.image) {
      Alert.alert('Image requise', 'Choisissez une image pour ce produit.');
      return;
    }
    if (!Number.isFinite(prix) || prix < 0 || !Number.isInteger(quantite) || quantite < 0) {
      Alert.alert('Valeurs invalides', 'Le prix doit être positif et la quantité un nombre entier positif.');
      return;
    }

    const donnees = {
      nom,
      description: valeurs.description.trim(),
      image: valeurs.image || null,
      prix,
      quantite,
      categorie: valeurs.categorieId ? { id: valeurs.categorieId } : null,
    };

    Keyboard.dismiss();
    setOperationEnCours(true);
    try {
      if (produitEnEdition) {
        await onModifierProduit(produitEnEdition.id, donnees);
      } else {
        await onAjouterProduit(donnees);
      }
      setFormulaireOuvert(false);
    } catch (erreur) {
      Alert.alert('Erreur', erreur.message || 'Impossible d’enregistrer le produit.');
    } finally {
      setOperationEnCours(false);
    }
  }

  async function confirmerSuppression() {
    if (!suppressionConfirmee) return;

    setOperationEnCours(true);
    try {
      await onSupprimerProduit(suppressionConfirmee.id);
      setSuppressionConfirmee(null);
    } catch (erreur) {
      Alert.alert('Erreur', erreur.message || 'Impossible de supprimer le produit.');
    } finally {
      setOperationEnCours(false);
    }
  }

  return (
    <View style={[styles.ecran, width < 520 && styles.ecranCompact]}>
      <View style={styles.entete}>
        <View style={styles.titres}>
          <View style={styles.marque}>
            <Text style={styles.initialeMarque}>G</Text>
          </View>
          <View>
            <Text style={styles.surtitre}>GESTION PRODUITS</Text>
          <Text style={styles.titre}>
            {modeAdmin
              ? afficherCommandes ? 'Commandes' : afficherCategories ? 'Catégories' : 'Gestion des produits'
              : 'Catalogue'}
          </Text>
          </View>
        </View>
        {modeAdmin && afficherCategories ? (
          <Pressable
            accessibilityRole="button"
            onPress={ouvrirCreationCategorie}
            style={({ pressed }) => [styles.boutonAjouter, pressed && styles.boutonAjouterPresse]}
          >
            <Text style={styles.texteBoutonAjouter}>+ Ajouter</Text>
          </Pressable>
        ) : modeAdmin && !afficherCommandes && !afficherCategories ? (
          <Pressable
            accessibilityRole="button"
            onPress={ouvrirCreation}
            style={({ pressed }) => [styles.boutonAjouter, pressed && styles.boutonAjouterPresse]}
          >
            <Text style={styles.texteBoutonAjouter}>+ Ajouter</Text>
          </Pressable>
        ) : !modeAdmin ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Ouvrir le panier, ${nombreArticlesPanier} articles`}
            onPress={() => {
              setCommandeConfirmee(null);
              setPanierOuvert(true);
            }}
            style={({ pressed }) => [styles.boutonAjouter, pressed && styles.boutonAjouterPresse]}
          >
            <Text style={styles.texteBoutonAjouter}>Panier · {nombreArticlesPanier}</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Se déconnecter"
          onPress={onDeconnexion}
          style={({ pressed }) => [styles.boutonDeconnexion, pressed && styles.boutonDeconnexionPresse]}
        >
          <Text style={styles.texteDeconnexion}>Quitter</Text>
        </Pressable>
      </View>

      <View style={styles.carteProfil}>
        <View style={styles.avatarProfil}>
          <Text style={styles.initialesProfil}>
            {(utilisateur.prenom?.[0] || utilisateur.email?.[0] || 'U').toUpperCase()}
          </Text>
        </View>
        <View style={styles.infosProfil}>
          <Text style={styles.email}>{utilisateur.email}</Text>
          <Text style={styles.role}>{modeAdmin ? 'Administrateur' : 'Client'}</Text>
        </View>
      </View>

      {modeAdmin && (
        <View style={styles.navigationAdmin}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setVueAdmin('produits')}
            style={[styles.ongletAdmin, !afficherCommandes && !afficherCategories && styles.ongletAdminActif]}
          >
            <Text style={[styles.texteOngletAdmin, !afficherCommandes && !afficherCategories && styles.texteOngletAdminActif]}>
              Produits
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setVueAdmin('categories')}
            style={[styles.ongletAdmin, afficherCategories && styles.ongletAdminActif]}
          >
            <Text style={[styles.texteOngletAdmin, afficherCategories && styles.texteOngletAdminActif]}>
              Catégories
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={ouvrirCommandes}
            style={[styles.ongletAdmin, afficherCommandes && styles.ongletAdminActif]}
          >
            <Text style={[styles.texteOngletAdmin, afficherCommandes && styles.texteOngletAdminActif]}>
              Commandes
            </Text>
          </Pressable>
        </View>
      )}

      <View style={styles.resume}>
        <View style={styles.resumeTexte}>
          <Text style={styles.resumeLabel}>
            {afficherCommandes ? 'COMMANDES' : afficherCategories ? 'CATÉGORIES' : modeAdmin ? 'RÉFÉRENCES' : 'PRODUITS'}
          </Text>
          <Text style={styles.resumeNombre}>
            {afficherCommandes ? commandes.length : afficherCategories ? categories.length : produits.length}
          </Text>
        </View>
        <Text style={styles.resumeLegende}>
          {afficherCommandes
            ? 'enregistrées'
            : afficherCategories
            ? 'au catalogue'
            : modeAdmin
            ? `produit${produits.length === 1 ? '' : 's'} au catalogue`
            : 'disponibles à découvrir'}
        </Text>
      </View>

      <View style={styles.titreListe}>
        <Text style={styles.titreListeTexte}>
          {afficherCommandes
            ? 'Toutes les commandes'
            : afficherCategories ? 'Gérer les catégories' : modeAdmin ? 'Votre catalogue' : 'À découvrir'}
        </Text>
        <Text style={styles.compteur}>
          {afficherCommandes ? commandes.length : afficherCategories ? categories.length : produitsAffiches.length}
        </Text>
      </View>
      {!afficherCommandes && !afficherCategories && categories.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtresCategories}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setCategorieFiltre('')}
            style={[styles.filtreCategorie, !categorieFiltre && styles.filtreCategorieActif]}
          >
            <Text style={[styles.texteFiltreCategorie, !categorieFiltre && styles.texteFiltreCategorieActif]}>
              Tout
            </Text>
          </Pressable>
          {categories.map((categorie) => {
            const active = categorieFiltre === String(categorie.id);
            return (
              <Pressable
                key={String(categorie.id)}
                accessibilityRole="button"
                onPress={() => setCategorieFiltre(active ? '' : String(categorie.id))}
                style={[styles.filtreCategorie, active && styles.filtreCategorieActif]}
              >
                <Text style={[styles.texteFiltreCategorie, active && styles.texteFiltreCategorieActif]}>
                  {categorie.nom}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
      <FlatList
        key={`${afficherCommandes ? 'commandes' : afficherCategories ? 'categories' : 'produits'}-${colonnes}`}
        data={afficherCommandes ? commandes : afficherCategories ? categories : produitsAffiches}
        numColumns={colonnes}
        columnWrapperStyle={colonnes > 1 ? styles.ligneColonnes : undefined}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <View style={colonnes > 1 ? styles.colonneProduit : undefined}>
          {afficherCategories ? (
          <View style={styles.carteCategorie}>
            <View style={styles.infosCategorie}>
              <Text style={styles.nomCategorie}>{item.nom}</Text>
              {item.description ? <Text style={styles.descriptionCategorie}>{item.description}</Text> : null}
            </View>
            <Pressable
              accessibilityRole="button"
              onPress={() => ouvrirModificationCategorie(item)}
              style={styles.actionCategorie}
            >
              <Text style={styles.texteActionCategorie}>Modifier</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => confirmerSuppressionCategorie(item)}
              style={styles.actionCategorie}
            >
              <Text style={styles.texteActionSupprimer}>Supprimer</Text>
            </Pressable>
          </View>
        ) : afficherCommandes ? (
          <View style={styles.carteCommande}>
            <View style={styles.enteteCommande}>
              <Text style={styles.titreCommande}>Commande · {String(item.id).slice(0, 8)}</Text>
              <Text style={styles.statutCommande}>Confirmée (simulation)</Text>
            </View>
            <Text style={styles.clientCommande}>{item.emailClient}</Text>
            <Text style={styles.dateCommande}>
              {new Date(item.dateCommande).toLocaleString()}
            </Text>
            {item.articles.map((article) => (
              <View key={`${item.id}-${article.produitId}`} style={styles.ligneCommande}>
                <Text style={styles.nomLigneCommande} numberOfLines={1}>
                  {article.quantite} × {article.nom}
                </Text>
                <Text style={styles.prixLigneCommande}>
                  {Number(article.sousTotal).toFixed(2)} €
                </Text>
              </View>
            ))}
            <View style={styles.totalCommande}>
              <Text style={styles.libelleTotal}>Total</Text>
              <Text style={styles.valeurTotal}>{Number(item.total).toFixed(2)} €</Text>
            </View>
          </View>
        ) : (
          <ProductCard
            produit={item}
            modeAdmin={modeAdmin}
            quantitePanier={
              panier.find((article) => String(article.produit.id) === String(item.id))?.quantite || 0
            }
            onAjouterPanier={() => ajouterAuPanier(item)}
            onModifier={modeAdmin ? () => ouvrirModification(item) : undefined}
            onSupprimer={modeAdmin ? () => setSuppressionConfirmee(item) : undefined}
          />
        )}
          </View>
        )}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={
          (afficherCommandes ? commandes.length === 0 : afficherCategories ? categories.length === 0 : produitsAffiches.length === 0)
            ? styles.listeVide
            : styles.contenuListe
        }
        ListEmptyComponent={
          <View style={styles.etatVide}>
            <Text style={styles.titreVide}>
              {afficherCommandes
                ? chargementCommandes ? 'Chargement des commandes…' : 'Aucune commande pour le moment'
                : afficherCategories ? 'Aucune catégorie pour le moment' : 'Aucun produit pour le moment'}
            </Text>
            <Text style={styles.descriptionVide}>
              {afficherCommandes
                ? 'Les commandes confirmées apparaîtront ici.'
                : afficherCategories
                ? 'Ajoutez une catégorie pour classer les produits du catalogue.'
                : 'Votre catalogue apparaîtra ici dès qu’il contiendra des produits.'}
            </Text>
          </View>
        }
      />

      <Modal
        visible={panierOuvert}
        transparent
        animationType="slide"
        onRequestClose={fermerPanier}
      >
        <View style={styles.fondModal}>
          <View style={styles.cartePanier}>
            {commandeConfirmee ? (
              <>
                <Text style={styles.titreModal}>Commande confirmée</Text>
                <Text style={styles.descriptionModal}>{commandeConfirmee.message}</Text>
                <ScrollView style={styles.listePanier} showsVerticalScrollIndicator={false}>
                  {commandeConfirmee.articles.map((article) => (
                    <View key={String(article.produitId)} style={styles.articlePanier}>
                      <View style={styles.infosArticlePanier}>
                        <Text style={styles.nomArticlePanier} numberOfLines={1}>{article.nom}</Text>
                        <Text style={styles.prixArticlePanier}>
                          {article.quantite} × {Number(article.prixUnitaire).toFixed(2)} €
                        </Text>
                        <Text style={styles.stockRestant}>
                          Stock restant : {article.quantiteRestante}
                        </Text>
                      </View>
                      <Text style={styles.sousTotalLigne}>
                        {Number(article.sousTotal).toFixed(2)} €
                      </Text>
                    </View>
                  ))}
                </ScrollView>
                <View style={styles.totalPanier}>
                  <Text style={styles.libelleTotal}>Total simulé</Text>
                  <Text style={styles.valeurTotal}>{Number(commandeConfirmee.total).toFixed(2)} €</Text>
                </View>
                <Pressable
                  accessibilityRole="button"
                  onPress={fermerPanier}
                  style={styles.boutonPrincipal}
                >
                  <Text style={styles.texteBoutonPrincipal}>Continuer mes achats</Text>
                </Pressable>
              </>
            ) : (
              <>
                <Text style={styles.titreModal}>Mon panier</Text>
                <Text style={styles.descriptionModal}>
                  {nombreArticlesPanier} article{nombreArticlesPanier === 1 ? '' : 's'}
                </Text>
                {panier.length === 0 ? (
                  <Text style={styles.panierVide}>Votre panier est vide.</Text>
                ) : (
                  <ScrollView style={styles.listePanier} showsVerticalScrollIndicator={false}>
                    {panier.map((article) => (
                      <View key={String(article.produit.id)} style={styles.articlePanier}>
                        <View style={styles.infosArticlePanier}>
                          <Text style={styles.nomArticlePanier} numberOfLines={1}>{article.produit.nom}</Text>
                          <Text style={styles.prixArticlePanier}>
                            {(Number(article.produit.prix) * article.quantite).toFixed(2)} €
                          </Text>
                        </View>
                        <View style={styles.controlesQuantite}>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Retirer une unité de ${article.produit.nom}`}
                            disabled={commandeEnCours}
                            onPress={() => changerQuantitePanier(article.produit.id, -1)}
                            style={styles.boutonQuantite}
                          >
                            <Text style={styles.texteBoutonQuantite}>−</Text>
                          </Pressable>
                          <Text style={styles.quantitePanier}>{article.quantite}</Text>
                          <Pressable
                            accessibilityRole="button"
                            accessibilityLabel={`Ajouter une unité de ${article.produit.nom}`}
                            disabled={commandeEnCours}
                            onPress={() => changerQuantitePanier(article.produit.id, 1)}
                            style={styles.boutonQuantite}
                          >
                            <Text style={styles.texteBoutonQuantite}>+</Text>
                          </Pressable>
                        </View>
                      </View>
                    ))}
                  </ScrollView>
                )}
                <View style={styles.totalPanier}>
                  <Text style={styles.libelleTotal}>Total</Text>
                  <Text style={styles.valeurTotal}>{totalPanier.toFixed(2)} €</Text>
                </View>
                <Text style={styles.notePanier}>
                  Paiement de démonstration : aucun paiement réel ni donnée bancaire ne sera utilisé.
                </Text>
                {panier.length > 0 && (
                  <Pressable
                    accessibilityRole="button"
                    disabled={commandeEnCours}
                    onPress={confirmerPaiementSimule}
                    style={({ pressed }) => [
                      styles.boutonPrincipal,
                      pressed && !commandeEnCours && styles.boutonPrincipalPresse,
                      commandeEnCours && styles.boutonDesactive,
                    ]}
                  >
                    <Text style={styles.texteBoutonPrincipal}>
                      {commandeEnCours ? 'Confirmation...' : 'Confirmer le paiement simulé'}
                    </Text>
                  </Pressable>
                )}
                <Pressable
                  accessibilityRole="button"
                  disabled={commandeEnCours}
                  onPress={fermerPanier}
                  style={styles.boutonAnnuler}
                >
                  <Text style={styles.texteAnnuler}>Continuer mes achats</Text>
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      <Modal
        visible={formulaireOuvert}
        transparent
        animationType="slide"
        onRequestClose={() => setFormulaireOuvert(false)}
      >
        <View style={styles.fondModal}>
          <ScrollView
            contentContainerStyle={styles.contenuModal}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.carteModal}>
              <Text style={styles.titreModal}>
                {produitEnEdition ? 'Modifier le produit' : 'Nouveau produit'}
              </Text>
              <Text style={styles.descriptionModal}>Complétez les informations du produit.</Text>

              <Text style={styles.labelChamp}>Image du produit</Text>
              {valeurs.image ? (
                <Image source={{ uri: valeurs.image }} style={styles.apercuImageProduit} resizeMode="cover" />
              ) : (
                <View style={styles.apercuImageVide}>
                  <Text style={styles.texteApercuImageVide}>Aucune image sélectionnée</Text>
                </View>
              )}
              <Pressable
                accessibilityRole="button"
                disabled={choixImageEnCours}
                onPress={choisirImage}
                style={styles.boutonImage}
              >
                <Text style={styles.texteBoutonImage}>
                  {choixImageEnCours ? 'Ouverture de la galerie...' : valeurs.image ? 'Changer l’image' : 'Choisir une image'}
                </Text>
              </Pressable>
              {Boolean(valeurs.image) && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setValeurs((actuelles) => ({ ...actuelles, image: '' }))}
                  style={styles.boutonRetirerImage}
                >
                  <Text style={styles.texteRetirerImage}>Retirer l’image</Text>
                </Pressable>
              )}

              <Text style={styles.labelChamp}>Nom *</Text>
              <TextInput
                style={styles.champ}
                placeholder="Nom du produit"
                placeholderTextColor="#9AA5B5"
                value={valeurs.nom}
                onChangeText={(nom) => setValeurs((actuelles) => ({ ...actuelles, nom }))}
                maxLength={120}
              />
              <Text style={styles.labelChamp}>Description</Text>
              <TextInput
                style={[styles.champ, styles.champDescription]}
                placeholder="Description du produit"
                placeholderTextColor="#9AA5B5"
                value={valeurs.description}
                onChangeText={(description) => setValeurs((actuelles) => ({ ...actuelles, description }))}
                multiline
                maxLength={500}
              />
              <Text style={styles.labelChamp}>Catégorie</Text>
              <View style={styles.choixCategories}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setValeurs((actuelles) => ({ ...actuelles, categorieId: '' }))}
                  style={[
                    styles.filtreCategorie,
                    !valeurs.categorieId && styles.filtreCategorieActif,
                  ]}
                >
                  <Text style={[
                    styles.texteFiltreCategorie,
                    !valeurs.categorieId && styles.texteFiltreCategorieActif,
                  ]}>
                    Aucune
                  </Text>
                </Pressable>
                {categories.map((categorie) => {
                  const active = valeurs.categorieId === String(categorie.id);
                  return (
                    <Pressable
                      key={String(categorie.id)}
                      accessibilityRole="button"
                      onPress={() => setValeurs((actuelles) => ({
                        ...actuelles,
                        categorieId: String(categorie.id),
                      }))}
                      style={[styles.filtreCategorie, active && styles.filtreCategorieActif]}
                    >
                      <Text style={[styles.texteFiltreCategorie, active && styles.texteFiltreCategorieActif]}>
                        {categorie.nom}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              <Text style={styles.labelChamp}>Prix (€) *</Text>
              <TextInput
                style={styles.champ}
                placeholder="0,00"
                placeholderTextColor="#9AA5B5"
                value={valeurs.prix}
                onChangeText={(prix) => setValeurs((actuelles) => ({ ...actuelles, prix: prix.replace(',', '.') }))}
                keyboardType="decimal-pad"
              />
              <Text style={styles.labelChamp}>Quantité en stock *</Text>
              <TextInput
                style={styles.champ}
                placeholder="0"
                placeholderTextColor="#9AA5B5"
                value={valeurs.quantite}
                onChangeText={(quantite) => setValeurs((actuelles) => ({ ...actuelles, quantite }))}
                keyboardType="number-pad"
              />

              <Pressable
                accessibilityRole="button"
                disabled={operationEnCours}
                onPress={enregistrerProduit}
                style={({ pressed }) => [
                  styles.boutonPrincipal,
                  pressed && !operationEnCours && styles.boutonPrincipalPresse,
                  operationEnCours && styles.boutonDesactive,
                ]}
              >
                <Text style={styles.texteBoutonPrincipal}>
                  {operationEnCours ? 'Enregistrement...' : produitEnEdition ? 'Enregistrer' : 'Ajouter le produit'}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                disabled={operationEnCours}
                onPress={() => setFormulaireOuvert(false)}
                style={styles.boutonAnnuler}
              >
                <Text style={styles.texteAnnuler}>Annuler</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        visible={categorieFormulaireOuvert}
        transparent
        animationType="fade"
        onRequestClose={() => setCategorieFormulaireOuvert(false)}
      >
        <View style={styles.fondModal}>
          <View style={styles.carteModal}>
            <Text style={styles.titreModal}>
              {categorieEnEdition ? 'Modifier la catégorie' : 'Nouvelle catégorie'}
            </Text>
            <Text style={styles.descriptionModal}>Les catégories servent à classer et filtrer les produits.</Text>
            <Text style={styles.labelChamp}>Nom *</Text>
            <TextInput
              style={styles.champ}
              placeholder="Ex. Informatique"
              placeholderTextColor="#9AA5B5"
              value={valeursCategorie.nom}
              onChangeText={(nom) => setValeursCategorie((actuelles) => ({ ...actuelles, nom }))}
              maxLength={100}
            />
            <Text style={styles.labelChamp}>Description</Text>
            <TextInput
              style={[styles.champ, styles.champDescription]}
              placeholder="Description facultative"
              placeholderTextColor="#9AA5B5"
              value={valeursCategorie.description}
              onChangeText={(description) => setValeursCategorie((actuelles) => ({ ...actuelles, description }))}
              maxLength={500}
              multiline
            />
            <Pressable
              accessibilityRole="button"
              disabled={operationEnCours}
              onPress={enregistrerCategorie}
              style={({ pressed }) => [
                styles.boutonPrincipal,
                pressed && !operationEnCours && styles.boutonPrincipalPresse,
                operationEnCours && styles.boutonDesactive,
              ]}
            >
              <Text style={styles.texteBoutonPrincipal}>
                {operationEnCours ? 'Enregistrement...' : categorieEnEdition ? 'Enregistrer' : 'Ajouter la catégorie'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={operationEnCours}
              onPress={() => setCategorieFormulaireOuvert(false)}
              style={styles.boutonAnnuler}
            >
              <Text style={styles.texteAnnuler}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      <Modal
        visible={Boolean(suppressionConfirmee)}
        transparent
        animationType="fade"
        onRequestClose={() => setSuppressionConfirmee(null)}
      >
        <View style={styles.fondModal}>
          <View style={styles.carteConfirmation}>
            <Text style={styles.titreModal}>Supprimer ce produit ?</Text>
            <Text style={styles.descriptionModal}>
              « {suppressionConfirmee?.nom} » sera supprimé définitivement.
            </Text>
            <Pressable
              accessibilityRole="button"
              disabled={operationEnCours}
              onPress={confirmerSuppression}
              style={({ pressed }) => [
                styles.boutonSupprimer,
                pressed && !operationEnCours && styles.boutonSupprimerPresse,
                operationEnCours && styles.boutonDesactive,
              ]}
            >
              <Text style={styles.texteBoutonSupprimer}>
                {operationEnCours ? 'Suppression...' : 'Supprimer'}
              </Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              disabled={operationEnCours}
              onPress={() => setSuppressionConfirmee(null)}
              style={styles.boutonAnnuler}
            >
              <Text style={styles.texteAnnuler}>Annuler</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  ecran: {
    flex: 1, width: '100%', maxWidth: 1240, alignSelf: 'center',
    paddingHorizontal: 28, paddingTop: 30, backgroundColor: '#F5F6F2',
  },
  ecranCompact: { paddingHorizontal: 16, paddingTop: 22 },
  entete: {
    flexDirection: 'row', alignItems: 'center', marginBottom: 20, paddingBottom: 18,
    borderBottomWidth: 1, borderBottomColor: '#E4E7DF',
  },
  titres: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  marque: {
    width: 42, height: 42, borderRadius: 13, backgroundColor: '#24483C',
    alignItems: 'center', justifyContent: 'center',
  },
  initialeMarque: { color: '#F5E9D1', fontSize: 23, fontWeight: '800' },
  surtitre: { color: '#758278', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 4 },
  titre: { color: '#1C2A24', fontSize: 26, fontWeight: '700' },
  boutonAjouter: {
    paddingHorizontal: 16, paddingVertical: 11, borderRadius: 10,
    backgroundColor: '#24483C', marginRight: 9,
  },
  boutonAjouterPresse: { backgroundColor: '#18372D' },
  texteBoutonAjouter: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  boutonDeconnexion: {
    paddingHorizontal: 13, paddingVertical: 10, borderRadius: 10,
    borderWidth: 1, borderColor: '#E1E5DE', backgroundColor: '#FFFFFF',
  },
  boutonDeconnexionPresse: { backgroundColor: '#EEEEEA' },
  texteDeconnexion: { color: '#50534B', fontSize: 12, fontWeight: '600' },
  carteProfil: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    borderWidth: 1, borderColor: '#E8EBE5', borderRadius: 14,
    padding: 13, marginBottom: 18,
  },
  avatarProfil: {
    width: 38, height: 38, borderRadius: 13, backgroundColor: '#EAF0E8',
    alignItems: 'center', justifyContent: 'center', marginRight: 11,
  },
  initialesProfil: { color: '#315746', fontSize: 15, fontWeight: '700' },
  infosProfil: { flex: 1 },
  email: { color: '#27362E', fontSize: 13, fontWeight: '700' },
  role: { color: '#7A857D', fontSize: 11, marginTop: 3 },
  navigationAdmin: {
    flexDirection: 'row', backgroundColor: '#E9EDE7', borderRadius: 12,
    padding: 4, marginBottom: 20,
  },
  ongletAdmin: { flex: 1, minHeight: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 9 },
  ongletAdminActif: {
    backgroundColor: '#FFFFFF', shadowColor: '#1B3127', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 5, elevation: 2,
  },
  texteOngletAdmin: { color: '#77837A', fontSize: 13, fontWeight: '600' },
  texteOngletAdminActif: { color: '#24483C', fontWeight: '700' },
  filtresCategories: { maxHeight: 42, marginBottom: 16 },
  filtreCategorie: {
    minHeight: 34, justifyContent: 'center', paddingHorizontal: 14, marginRight: 8,
    borderRadius: 18, backgroundColor: '#E9EDE7',
  },
  filtreCategorieActif: { backgroundColor: '#24483C' },
  texteFiltreCategorie: { color: '#526057', fontSize: 12, fontWeight: '600' },
  texteFiltreCategorieActif: { color: '#FFFFFF' },
  choixCategories: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  carteCategorie: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF',
    borderRadius: 13, padding: 16, marginBottom: 11, borderWidth: 1, borderColor: '#E7EBE5',
  },
  ligneColonnes: { gap: 16 },
  colonneProduit: { flex: 1, minWidth: 0 },
  infosCategorie: { flex: 1, marginRight: 8 },
  nomCategorie: { color: '#35382F', fontSize: 14, fontWeight: '600' },
  descriptionCategorie: { color: '#70736B', fontSize: 12, marginTop: 4 },
  actionCategorie: { paddingHorizontal: 8, paddingVertical: 7 },
  texteActionCategorie: { color: '#3F543C', fontSize: 12, fontWeight: '600' },
  texteActionSupprimer: { color: '#9B3D32', fontSize: 12, fontWeight: '600' },
  resume: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#24483C',
    borderRadius: 16, padding: 19, marginBottom: 24,
  },
  resumeTexte: { minWidth: 61 },
  resumeLabel: { color: '#C4D3C7', fontSize: 9, fontWeight: '700', letterSpacing: 1 },
  resumeNombre: { color: '#FFFFFF', fontSize: 26, fontWeight: '700', marginTop: 2 },
  resumeLegende: { color: '#D4E0D5', fontSize: 12, fontWeight: '500', flex: 1, textAlign: 'right' },
  titreListe: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  titreListeTexte: { color: '#26372E', fontSize: 17, fontWeight: '700' },
  compteur: {
    color: '#315746', backgroundColor: '#E7EEE5', overflow: 'hidden',
    borderRadius: 7, paddingHorizontal: 8, paddingVertical: 4,
    fontSize: 11, fontWeight: '600', marginLeft: 9,
  },
  contenuListe: { paddingBottom: 30 },
  listeVide: { flexGrow: 1, paddingBottom: 22 },
  etatVide: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, flex: 1, minHeight: 180 },
  titreVide: { color: '#35382F', fontSize: 16, fontWeight: '600', textAlign: 'center' },
  descriptionVide: { color: '#70736B', fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  carteCommande: {
    backgroundColor: '#FFFFFF', borderRadius: 14, padding: 17, marginBottom: 12,
    borderWidth: 1, borderColor: '#E7EBE5',
  },
  enteteCommande: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  titreCommande: { color: '#242720', fontSize: 14, fontWeight: '600', flexShrink: 1 },
  statutCommande: { color: '#3F543C', backgroundColor: '#E9EAE3', fontSize: 10, fontWeight: '600', padding: 6, borderRadius: 4 },
  clientCommande: { color: '#50534B', fontSize: 13, fontWeight: '500', marginTop: 10 },
  dateCommande: { color: '#85877F', fontSize: 11, marginTop: 3, marginBottom: 9 },
  ligneCommande: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 8, borderTopWidth: 1, borderTopColor: '#EDEDE8',
  },
  nomLigneCommande: { color: '#50534B', fontSize: 12, flex: 1, marginRight: 10 },
  prixLigneCommande: { color: '#35382F', fontSize: 12, fontWeight: '600' },
  totalCommande: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: '#E5E5DF', paddingTop: 11, marginTop: 4,
  },
  fondModal: {
    flex: 1, justifyContent: 'center', backgroundColor: 'rgba(20,35,28,0.48)',
    paddingHorizontal: 20, paddingVertical: 24,
  },
  contenuModal: { flexGrow: 1, justifyContent: 'center' },
  carteModal: {
    backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22,
    borderWidth: 1, borderColor: '#E7EBE5',
  },
  carteConfirmation: {
    backgroundColor: '#FFFFFF', borderRadius: 18, padding: 22,
    borderWidth: 1, borderColor: '#E7EBE5',
  },
  titreModal: { color: '#242720', fontSize: 21, fontWeight: '600' },
  descriptionModal: { color: '#70736B', fontSize: 14, lineHeight: 20, marginTop: 7, marginBottom: 20 },
  labelChamp: { color: '#35382F', fontSize: 13, fontWeight: '500', marginBottom: 7 },
  apercuImageProduit: {
    width: '100%', height: 190, borderRadius: 6, backgroundColor: '#F3F4EF', marginBottom: 10,
  },
  apercuImageVide: {
    width: '100%', height: 110, borderRadius: 6, backgroundColor: '#F3F4EF',
    alignItems: 'center', justifyContent: 'center', marginBottom: 10,
  },
  texteApercuImageVide: { color: '#70736B', fontSize: 13 },
  boutonImage: {
    minHeight: 44, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1, borderColor: '#DADBD3', borderRadius: 6, marginBottom: 5,
  },
  texteBoutonImage: { color: '#3F543C', fontSize: 13, fontWeight: '600' },
  boutonRetirerImage: { alignSelf: 'flex-end', paddingVertical: 8, marginBottom: 6 },
  texteRetirerImage: { color: '#9B3D32', fontSize: 12, fontWeight: '600' },
  champ: {
    minHeight: 48, borderWidth: 1, borderColor: '#DADBD3', borderRadius: 6,
    paddingHorizontal: 13, color: '#242720', fontSize: 15, backgroundColor: '#FFFFFF',
    marginBottom: 15,
  },
  champDescription: { minHeight: 76, paddingTop: 12, textAlignVertical: 'top' },
  boutonPrincipal: {
    minHeight: 50, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#24483C', borderRadius: 11, marginTop: 4,
  },
  boutonPrincipalPresse: { backgroundColor: '#32442F' },
  texteBoutonPrincipal: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  boutonAnnuler: { alignItems: 'center', justifyContent: 'center', minHeight: 46, marginTop: 5 },
  texteAnnuler: { color: '#50534B', fontSize: 14, fontWeight: '500' },
  boutonSupprimer: {
    minHeight: 50, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#9B3D32', borderRadius: 6,
  },
  boutonSupprimerPresse: { backgroundColor: '#7D3028' },
  texteBoutonSupprimer: { color: '#FFFFFF', fontSize: 14, fontWeight: '600' },
  boutonDesactive: { opacity: 0.6 },
  cartePanier: {
    backgroundColor: '#FFFFFF', borderRadius: 8, padding: 20,
    borderWidth: 1, borderColor: '#E5E5DF', maxHeight: '85%',
  },
  listePanier: { maxHeight: 300 },
  panierVide: { color: '#7A8698', fontSize: 14, paddingVertical: 20, textAlign: 'center' },
  articlePanier: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: '#EDEDE8',
  },
  infosArticlePanier: { flex: 1, marginRight: 12 },
  nomArticlePanier: { color: '#35382F', fontSize: 14, fontWeight: '600' },
  prixArticlePanier: { color: '#70736B', fontSize: 12, marginTop: 4 },
  controlesQuantite: { flexDirection: 'row', alignItems: 'center' },
  boutonQuantite: {
    width: 32, height: 32, borderRadius: 6, backgroundColor: '#E9EAE3',
    alignItems: 'center', justifyContent: 'center',
  },
  texteBoutonQuantite: { color: '#3F543C', fontSize: 18, fontWeight: '600' },
  quantitePanier: { color: '#35382F', minWidth: 30, textAlign: 'center', fontSize: 14, fontWeight: '600' },
  totalPanier: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    borderTopWidth: 1, borderTopColor: '#E5E5DF', paddingTop: 14, marginTop: 12,
  },
  libelleTotal: { color: '#50534B', fontSize: 14, fontWeight: '500' },
  valeurTotal: { color: '#242720', fontSize: 20, fontWeight: '700' },
  notePanier: { color: '#85877F', fontSize: 11, lineHeight: 16, marginTop: 10, marginBottom: 8 },
  sousTotalLigne: { color: '#35382F', fontSize: 14, fontWeight: '600' },
  stockRestant: { color: '#70736B', fontSize: 11, marginTop: 4 },
});