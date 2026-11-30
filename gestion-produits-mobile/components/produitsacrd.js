import { View, Text, Pressable, StyleSheet, Image } from 'react-native';

export default function ProductCard({
  produit,
  modeAdmin,
  quantitePanier = 0,
  onAjouterPanier,
  onModifier,
  onSupprimer,
}) {
  const stockFaible = produit.quantite <= 5;
  const ruptureStock = produit.quantite <= 0;

  return (
    <View style={styles.carte}>
      {produit.image ? (
        <View style={styles.conteneurImage}>
          <Image source={{ uri: produit.image }} style={styles.imageProduit} resizeMode="cover" />
          {produit.categorie?.nom ? (
            <View style={styles.badgeCategorie}>
              <Text style={styles.texteBadgeCategorie}>{produit.categorie.nom}</Text>
            </View>
          ) : null}
        </View>
      ) : null}
      <View style={styles.entete}>
        <View style={styles.infosProduit}>
          <Text style={styles.nom} numberOfLines={1}>{produit.nom}</Text>
          <Text style={styles.description} numberOfLines={2}>
            {produit.description || 'Aucune description disponible'}
          </Text>
        </View>
      </View>
      <View style={styles.separateur} />
      <View style={styles.piedCarte}>
        <View>
          <Text style={styles.label}>PRIX UNITAIRE</Text>
          <Text style={styles.prix}>{produit.prix} <Text style={styles.devise}>€</Text></Text>
        </View>
        <View style={[styles.badgeStock, stockFaible ? styles.badgeStockFaible : styles.badgeStockDisponible]}>
          <View style={[styles.pointStock, stockFaible ? styles.pointStockFaible : styles.pointStockDisponible]} />
          <Text style={[styles.texteStock, stockFaible ? styles.texteStockFaible : styles.texteStockDisponible]}>
            {produit.quantite} en stock
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        {modeAdmin ? (
          <>
            <Pressable accessibilityRole="button" onPress={onModifier} hitSlop={6}>
              <Text style={styles.actionModifier}>Modifier</Text>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={onSupprimer} hitSlop={6}>
              <Text style={styles.actionSupprimer}>Supprimer</Text>
            </Pressable>
          </>
        ) : (
          <Pressable
            accessibilityRole="button"
            disabled={ruptureStock}
            onPress={onAjouterPanier}
            style={({ pressed }) => [
              styles.boutonPanier,
              ruptureStock && styles.boutonPanierDesactive,
              pressed && !ruptureStock && styles.boutonPanierPresse,
            ]}
          >
            <Text style={[styles.texteBoutonPanier, ruptureStock && styles.texteBoutonPanierDesactive]}>
              {ruptureStock ? 'Indisponible' : quantitePanier ? `Dans le panier (${quantitePanier}) · +` : 'Ajouter au panier'}
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: {
    backgroundColor: '#FFFFFF', borderRadius: 16, padding: 12, marginBottom: 4,
    borderWidth: 1, borderColor: '#E7EBE5',
    shadowColor: '#21352B', shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06, shadowRadius: 12, elevation: 2,
  },
  conteneurImage: { position: 'relative', marginBottom: 13 },
  imageProduit: { width: '100%', height: 190, borderRadius: 11, backgroundColor: '#F0F3ED' },
  badgeCategorie: {
    position: 'absolute', left: 10, bottom: 10, paddingHorizontal: 10, paddingVertical: 6,
    borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.94)',
  },
  texteBadgeCategorie: { color: '#315746', fontSize: 10, fontWeight: '700' },
  entete: { flexDirection: 'row', alignItems: 'center' },
  infosProduit: { flex: 1 },
  nom: { color: '#1F3027', fontSize: 16, fontWeight: '700', marginBottom: 5 },
  description: { color: '#78837B', fontSize: 12, lineHeight: 18 },
  separateur: { height: 1, backgroundColor: '#EEF1EC', marginVertical: 13 },
  piedCarte: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  label: { color: '#85877F', fontSize: 9, fontWeight: '700', letterSpacing: 0.7 },
  prix: { color: '#1F3027', fontSize: 20, fontWeight: '800', marginTop: 3 },
  devise: { color: '#78837B', fontSize: 14, fontWeight: '500' },
  badgeStock: { flexDirection: 'row', alignItems: 'center', borderRadius: 20, paddingHorizontal: 10, paddingVertical: 7 },
  badgeStockDisponible: { backgroundColor: '#ECFDF3' },
  badgeStockFaible: { backgroundColor: '#FFF5E8' },
  pointStock: { width: 7, height: 7, borderRadius: 4, marginRight: 6 },
  pointStockDisponible: { backgroundColor: '#12B76A' },
  pointStockFaible: { backgroundColor: '#F79009' },
  texteStock: { fontSize: 11, fontWeight: '700' },
  texteStockDisponible: { color: '#067647' },
  texteStockFaible: { color: '#B54708' },
  actions: {
    flexDirection: 'row', justifyContent: 'flex-end',
    borderTopWidth: 1, borderTopColor: '#EEF1F6', marginTop: 14, paddingTop: 12,
  },
  actionModifier: { color: '#3F543C', fontSize: 13, fontWeight: '600', padding: 6, marginRight: 12 },
  actionSupprimer: { color: '#9B3D32', fontSize: 13, fontWeight: '600', padding: 6 },
  boutonPanier: {
    backgroundColor: '#24483C', borderRadius: 9, paddingHorizontal: 13, paddingVertical: 10,
  },
  boutonPanierPresse: { backgroundColor: '#32442F' },
  boutonPanierDesactive: { backgroundColor: '#E8E8E2' },
  texteBoutonPanier: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  texteBoutonPanierDesactive: { color: '#70736B' },
});