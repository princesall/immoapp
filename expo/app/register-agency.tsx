import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator, Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Building2, Mail, Phone, MapPin, FileText, User, Clock } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import { Agency } from '@/types';

export default function RegisterAgencyScreen() {
  const router = useRouter();
  const { addAgency } = useData();

  const [name, setName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const handleSubmit = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom de l\'agence est requis.');
      return;
    }
    if (!contactName.trim()) {
      Alert.alert('Erreur', 'Le nom du responsable est requis.');
      return;
    }
    if (!email.trim()) {
      Alert.alert('Erreur', 'L\'email est requis.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Erreur', 'Le telephone est requis.');
      return;
    }

    setLoading(true);

    const agency: Agency = {
      id: `agency-${Date.now()}`,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim(),
      address: address.trim() || 'Non specifie',
      description: description.trim() || 'Agence immobiliere',
      status: 'pending',
      createdAt: new Date().toISOString().split('T')[0],
      propertyCount: 0,
      contactName: contactName.trim(),
    };

    addAgency(agency);
    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#1A2B4A', '#0F1B30', '#0A1220']}
          style={StyleSheet.absoluteFill}
        />
        <SafeAreaView style={styles.safeArea}>
          <View style={styles.successContainer}>
            <Animated.View style={[styles.successContent, { opacity: fadeAnim }]}>
              <View style={styles.successIconWrap}>
                <Clock size={48} color={Colors.accent} />
              </View>
              <Text style={styles.successTitle}>Demande envoyee !</Text>
              <Text style={styles.successMessage}>
                Votre demande d'inscription a ete envoyee a l'administration.
                {'\n\n'}
                Une fois approuvee, l'administration generera vos identifiants de connexion.
                {'\n\n'}
                Vous serez contacte par email ou telephone.
              </Text>
              <View style={styles.infoCard}>
                <Text style={styles.infoCardTitle}>Agence : {name}</Text>
                <Text style={styles.infoCardText}>Responsable : {contactName}</Text>
                <Text style={styles.infoCardText}>Email : {email}</Text>
                <Text style={styles.infoCardText}>Statut : En attente d'approbation</Text>
              </View>
              <TouchableOpacity
                style={styles.backToLoginBtn}
                onPress={() => router.replace('/' as any)}
              >
                <Text style={styles.backToLoginText}>Retour a la connexion</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A2B4A', '#0F1B30', '#0A1220']}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardView}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <ArrowLeft size={20} color="rgba(255,255,255,0.7)" />
              <Text style={styles.backText}>Retour</Text>
            </TouchableOpacity>

            <Animated.View style={{ opacity: fadeAnim }}>
              <View style={styles.miniLogo}>
                <LinearGradient colors={[Colors.accent, '#D4A854']} style={styles.miniLogoGrad}>
                  <Building2 size={20} color={Colors.white} />
                </LinearGradient>
                <Text style={styles.miniLogoText}>ImmoConnect</Text>
              </View>

              <View style={styles.formHeader}>
                <View style={[styles.formIconWrap, { backgroundColor: Colors.accent + '25' }]}>
                  <Building2 size={28} color={Colors.accent} />
                </View>
                <Text style={styles.formTitle}>Inscrire mon agence</Text>
                <Text style={styles.formSubtitle}>
                  Votre demande sera envoyee a l'administration pour approbation
                </Text>
              </View>

              <Text style={styles.inputLabel}>Nom de l'agence *</Text>
              <View style={styles.inputRow}>
                <Building2 size={18} color="rgba(255,255,255,0.4)" />
                <TextInput
                  style={styles.textInput}
                  value={name}
                  onChangeText={setName}
                  placeholder="Ex: Prestige Immobilier"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                />
              </View>

              <Text style={styles.inputLabel}>Nom du responsable *</Text>
              <View style={styles.inputRow}>
                <User size={18} color="rgba(255,255,255,0.4)" />
                <TextInput
                  style={styles.textInput}
                  value={contactName}
                  onChangeText={setContactName}
                  placeholder="Nom et prenom"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                />
              </View>

              <Text style={styles.inputLabel}>Email *</Text>
              <View style={styles.inputRow}>
                <Mail size={18} color="rgba(255,255,255,0.4)" />
                <TextInput
                  style={styles.textInput}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="contact@agence.com"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
              </View>

              <Text style={styles.inputLabel}>Telephone *</Text>
              <View style={styles.inputRow}>
                <Phone size={18} color="rgba(255,255,255,0.4)" />
                <TextInput
                  style={styles.textInput}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="+225 07 00 00 00"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  keyboardType="phone-pad"
                />
              </View>

              <Text style={styles.inputLabel}>Adresse</Text>
              <View style={styles.inputRow}>
                <MapPin size={18} color="rgba(255,255,255,0.4)" />
                <TextInput
                  style={styles.textInput}
                  value={address}
                  onChangeText={setAddress}
                  placeholder="Cocody, Abidjan"
                  placeholderTextColor="rgba(255,255,255,0.3)"
                />
              </View>

              <Text style={styles.inputLabel}>Description</Text>
              <View style={[styles.inputRow, { height: 90, alignItems: 'flex-start', paddingVertical: 14 }]}>
                <FileText size={18} color="rgba(255,255,255,0.4)" style={{ marginTop: 2 }} />
                <TextInput
                  style={[styles.textInput, { textAlignVertical: 'top' }]}
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Decrivez votre agence..."
                  placeholderTextColor="rgba(255,255,255,0.3)"
                  multiline
                />
              </View>

              <TouchableOpacity
                style={styles.submitBtn}
                onPress={handleSubmit}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.white} />
                ) : (
                  <Text style={styles.submitBtnText}>Envoyer la demande</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.loginLink}
                onPress={() => router.back()}
              >
                <Text style={styles.loginLinkText}>
                  Deja des identifiants ?{' '}
                  <Text style={styles.loginLinkBold}>Se connecter</Text>
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 20,
    alignSelf: 'flex-start',
  },
  backText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '500' as const,
  },
  miniLogo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    alignSelf: 'center',
    marginBottom: 24,
  },
  miniLogoGrad: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniLogoText: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  formHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  formIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  formTitle: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  formSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 4,
    textAlign: 'center',
    lineHeight: 18,
  },
  inputLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600' as const,
    marginBottom: 6,
    marginTop: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 52,
    gap: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  textInput: {
    flex: 1,
    color: Colors.white,
    fontSize: 15,
  },
  submitBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    backgroundColor: Colors.accent,
  },
  submitBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  loginLink: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 8,
    marginBottom: 20,
  },
  loginLinkText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
  },
  loginLinkBold: {
    color: Colors.white,
    fontWeight: '700' as const,
  },
  successContainer: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  successContent: {
    alignItems: 'center',
  },
  successIconWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.accent + '20',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '800' as const,
    color: Colors.white,
    marginBottom: 12,
  },
  successMessage: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  infoCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    marginBottom: 24,
  },
  infoCardTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
    marginBottom: 4,
  },
  infoCardText: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.6)',
  },
  backToLoginBtn: {
    backgroundColor: Colors.accent,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
  },
  backToLoginText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
});
