import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ScrollView } from 'react-native';
import { connexion } from '../api';

export default function LoginScreen({ onConnecte, onInscription }) {
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');

  async function seConnecter() {
    try {
      const moi = await connexion(email, motDePasse);
      onConnecte(moi);
    } catch (erreur) {
      Alert.alert('Erreur', erreur.message);
    }
  }

  return (
    <ScrollView
      style={styles.ecran}
      contentContainerStyle={styles.contenu}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.carte}>
        <View style={styles.marque}>
          <Text style={styles.initialeMarque}>G</Text>
        </View>
        <Text style={styles.surtitre}>GESTION PRODUITS</Text>
        <Text style={styles.titre}>Connexion</Text>
        <Text style={styles.description}>Retrouvez votre espace et votre sélection en quelques secondes.</Text>

        <Text style={styles.label}>Adresse e-mail</Text>
        <TextInput
          style={styles.champ}
          placeholder="vous@exemple.com"
          placeholderTextColor="#9AA5B5"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          autoComplete="email"
        />
        <Text style={styles.label}>Mot de passe</Text>
        <TextInput
          style={styles.champ}
          placeholder="Votre mot de passe"
          placeholderTextColor="#9AA5B5"
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
          autoComplete="current-password"
        />

        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.boutonPrincipal, pressed && styles.boutonPresse]}
          onPress={seConnecter}
        >
          <Text style={styles.texteBoutonPrincipal}>Se connecter</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onInscription}
          style={({ pressed }) => [styles.lienInscription, pressed && styles.lienPresse]}
        >
          <Text style={styles.texteLien}>Créer un compte</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: '#F4F6F1' },
  contenu: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 },
  carte: {
    width: '100%', maxWidth: 460, alignSelf: 'center', padding: 30,
    backgroundColor: '#FFFFFF', borderRadius: 22,
    borderWidth: 1, borderColor: '#E7EBE5',
    shadowColor: '#20372B', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08, shadowRadius: 24, elevation: 4,
  },
  marque: {
    width: 50, height: 50, borderRadius: 16, backgroundColor: '#24483C',
    alignItems: 'center', justifyContent: 'center', marginBottom: 17,
  },
  initialeMarque: { color: '#F5E9D1', fontSize: 27, fontWeight: '800' },
  surtitre: { color: '#6E8175', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 7 },
  titre: { color: '#1D2D24', fontSize: 29, fontWeight: '700' },
  description: { color: '#77837A', fontSize: 14, lineHeight: 21, marginTop: 7, marginBottom: 27 },
  label: { color: '#35473C', fontSize: 13, fontWeight: '600', marginBottom: 8 },
  champ: {
    height: 52, borderWidth: 1, borderColor: '#DFE5DE', borderRadius: 10,
    paddingHorizontal: 14, color: '#1D2D24', fontSize: 15, backgroundColor: '#FBFCFA',
    marginBottom: 18,
  },
  boutonPrincipal: {
    minHeight: 52, alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#24483C', borderRadius: 11, marginTop: 4,
  },
  boutonPresse: { backgroundColor: '#32442F' },
  texteBoutonPrincipal: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  lienInscription: { alignItems: 'center', paddingVertical: 16 },
  lienPresse: { opacity: 0.65 },
  texteLien: { color: '#3F543C', fontSize: 14, fontWeight: '600' },
});