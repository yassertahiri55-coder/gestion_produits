import { useState } from 'react';
import { View, Text, TextInput, Pressable, StyleSheet, Alert, ScrollView } from 'react-native';
import { inscription } from '../api';

export default function RegisterScreen({ onRetour }) {
  const [prenom, setPrenom] = useState('');
  const [nom, setNom] = useState('');
  const [telephone, setTelephone] = useState('');
  const [pays, setPays] = useState('');
  const [email, setEmail] = useState('');
  const [motDePasse, setMotDePasse] = useState('');

  async function sInscrire() {
    try {
      await inscription({ prenom, nom, telephone, pays, email, motDePasse });
      Alert.alert('Compte créé', 'Vous pouvez maintenant vous connecter.');
      onRetour();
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
        <Text style={styles.titre}>Créer un compte</Text>
        <Text style={styles.description}>Quelques informations pour rejoindre votre espace boutique.</Text>

        <Text style={styles.label}>Prénom</Text>
        <TextInput
          style={styles.champ}
          placeholder="Votre prénom"
          placeholderTextColor="#9AA5B5"
          value={prenom}
          onChangeText={setPrenom}
          autoComplete="given-name"
        />
        <Text style={styles.label}>Nom</Text>
        <TextInput
          style={styles.champ}
          placeholder="Votre nom"
          placeholderTextColor="#9AA5B5"
          value={nom}
          onChangeText={setNom}
          autoComplete="family-name"
        />
        <Text style={styles.label}>Téléphone</Text>
        <TextInput
          style={styles.champ}
          placeholder="Votre numéro de téléphone"
          placeholderTextColor="#9AA5B5"
          value={telephone}
          onChangeText={setTelephone}
          keyboardType="phone-pad"
          autoComplete="tel"
        />
        <Text style={styles.label}>Pays</Text>
        <TextInput
          style={styles.champ}
          placeholder="Votre pays"
          placeholderTextColor="#9AA5B5"
          value={pays}
          onChangeText={setPays}
        />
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
          placeholder="6 caractères minimum"
          placeholderTextColor="#9AA5B5"
          value={motDePasse}
          onChangeText={setMotDePasse}
          secureTextEntry
          autoComplete="new-password"
        />
        <Pressable
          accessibilityRole="button"
          style={({ pressed }) => [styles.boutonPrincipal, pressed && styles.boutonPresse]}
          onPress={sInscrire}
        >
          <Text style={styles.texteBoutonPrincipal}>Créer mon compte</Text>
          <Text style={styles.flecheBouton}>→</Text>
        </Pressable>

        <Pressable
          accessibilityRole="button"
          onPress={onRetour}
          style={({ pressed }) => [styles.boutonRetour, pressed && styles.boutonRetourPresse]}
        >
          <Text style={styles.texteBoutonRetour}>J&apos;ai déjà un compte</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  ecran: { flex: 1, backgroundColor: '#F4F6F1' },
  contenu: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 24 },
  titre: { color: '#1D2D24', fontSize: 28, fontWeight: '700' },
  description: { color: '#77837A', fontSize: 14, lineHeight: 20, marginTop: 7, marginBottom: 22 },
  carte: {
    width: '100%', maxWidth: 560, alignSelf: 'center', padding: 26,
    backgroundColor: '#FFFFFF', borderRadius: 22,
    borderWidth: 1, borderColor: '#E7EBE5',
    shadowColor: '#20372B', shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.08, shadowRadius: 24, elevation: 4,
  },
  marque: {
    width: 48, height: 48, borderRadius: 15, backgroundColor: '#24483C',
    alignItems: 'center', justifyContent: 'center', marginBottom: 15,
  },
  initialeMarque: { color: '#F5E9D1', fontSize: 26, fontWeight: '800' },
  surtitre: { color: '#6E8175', fontSize: 10, fontWeight: '700', letterSpacing: 1.5, marginBottom: 7 },
  label: { color: '#35473C', fontSize: 13, fontWeight: '600', marginBottom: 7 },
  champ: {
    height: 50, borderWidth: 1, borderColor: '#DFE5DE', borderRadius: 10,
    paddingHorizontal: 13, color: '#1D2D24', fontSize: 15, backgroundColor: '#FBFCFA',
    marginBottom: 13,
  },
  boutonPrincipal: {
    minHeight: 50, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#24483C', borderRadius: 11,
  },
  boutonPresse: { backgroundColor: '#32442F' },
  texteBoutonPrincipal: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },
  flecheBouton: { color: '#FFFFFF', fontSize: 20, fontWeight: '600', marginLeft: 9, marginTop: -2 },
  boutonRetour: { alignItems: 'center', justifyContent: 'center', minHeight: 44, marginTop: 7 },
  boutonRetourPresse: { opacity: 0.65 },
  texteBoutonRetour: { color: '#3F543C', fontSize: 14, fontWeight: '600' },
});