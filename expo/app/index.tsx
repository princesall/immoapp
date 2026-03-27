import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions,
  TextInput, KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, Building2, User, Eye, EyeOff, ArrowLeft, Phone, Lock } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';

const { width } = Dimensions.get('window');

type ScreenMode = 'select' | 'admin-login' | 'agency-login' | 'client-login';

export default function LoginScreen() {
  const { user, isLoading, loginAdmin, loginAgency, loginClient } = useAuth();
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

  const [mode, setMode] = useState<ScreenMode>('select');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isLoading && user) {
      if (user.role === 'client') {
        router.replace('/client/explore' as any);
      } else {
        router.replace(`/${user.role}/dashboard` as any);
      }
    }
  }, [user, isLoading]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  useEffect(() => {
    slideAnim.setValue(20);
    Animated.timing(slideAnim, { toValue: 0, duration: 300, useNativeDriver: true }).start();
  }, [mode]);

  const resetForm = () => {
    setUsername('');
    setPassword('');
    setPhone('');
    setShowPwd(false);
  };

  const goBack = () => {
    resetForm();
    setMode('select');
  };

  const handleAdminLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }
    setLoading(true);
    const result = await loginAdmin(username.trim(), password.trim());
    setLoading(false);
    if (result.success) {
      router.replace('/admin/dashboard' as any);
    } else {
      Alert.alert('Erreur', result.error ?? 'Connexion echouee.');
    }
  };

  const handleAgencyLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }
    setLoading(true);
    const result = await loginAgency(username.trim(), password.trim());
    setLoading(false);
    if (result.success) {
      router.replace('/agency/dashboard' as any);
    } else {
      Alert.alert('Erreur', result.error ?? 'Connexion echouee.');
    }
  };

  const handleClientLogin = async () => {
    if (!phone.trim() || !password.trim()) {
      Alert.alert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }
    setLoading(true);
    const result = await loginClient(phone.trim(), password.trim());
    setLoading(false);
    if (result.success) {
      router.replace('/client/explore' as any);
    } else {
      Alert.alert('Erreur', result.error ?? 'Connexion echouee.');
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.accent} />
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  const renderSelectMode = () => (
    <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>
      <Text style={styles.selectLabel}>Se connecter en tant que</Text>

      <TouchableOpacity
        style={styles.roleCard}
        onPress={() => { resetForm(); setMode('admin-login'); }}
        activeOpacity={0.85}
        testID="login-admin"
      >
        <View style={[styles.roleIconContainer, { backgroundColor: '#6366F118' }]}>
          <Shield size={24} color="#6366F1" />
        </View>
        <View style={styles.roleInfo}>
          <Text style={styles.roleLabel}>Administration</Text>
          <Text style={styles.roleDesc}>Gerer les agences et la plateforme</Text>
        </View>
        <View style={[styles.roleArrow, { backgroundColor: '#6366F1' }]}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.roleCard}
        onPress={() => { resetForm(); setMode('agency-login'); }}
        activeOpacity={0.85}
        testID="login-agency"
      >
        <View style={[styles.roleIconContainer, { backgroundColor: Colors.accent + '18' }]}>
          <Building2 size={24} color={Colors.accent} />
        </View>
        <View style={styles.roleInfo}>
          <Text style={styles.roleLabel}>Agence</Text>
          <Text style={styles.roleDesc}>Publier et gerer vos biens</Text>
        </View>
        <View style={[styles.roleArrow, { backgroundColor: Colors.accent }]}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.roleCard}
        onPress={() => { resetForm(); setMode('client-login'); }}
        activeOpacity={0.85}
        testID="login-client"
      >
        <View style={[styles.roleIconContainer, { backgroundColor: '#10B98118' }]}>
          <User size={24} color="#10B981" />
        </View>
        <View style={styles.roleInfo}>
          <Text style={styles.roleLabel}>Client</Text>
          <Text style={styles.roleDesc}>Rechercher et acheter ou louer</Text>
        </View>
        <View style={[styles.roleArrow, { backgroundColor: '#10B981' }]}>
          <Text style={styles.arrowText}>→</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderAdminLogin = () => (
    <Animated.View style={[styles.formContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <TouchableOpacity style={styles.backBtn} onPress={goBack}>
        <ArrowLeft size={20} color="rgba(255,255,255,0.7)" />
        <Text style={styles.backText}>Retour</Text>
      </TouchableOpacity>

      <View style={styles.formHeader}>
        <View style={[styles.formIconWrap, { backgroundColor: '#6366F125' }]}>
          <Shield size={28} color="#6366F1" />
        </View>
        <Text style={styles.formTitle}>Administration</Text>
        <Text style={styles.formSubtitle}>Connectez-vous avec vos identifiants</Text>
      </View>

      <Text style={styles.inputLabel}>Identifiant</Text>
      <View style={styles.inputRow}>
        <User size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={username}
          onChangeText={setUsername}
          placeholder="Entrez votre identifiant"
          placeholderTextColor="rgba(255,255,255,0.3)"
          autoCapitalize="none"
        />
      </View>

      <Text style={styles.inputLabel}>Mot de passe</Text>
      <View style={styles.inputRow}>
        <Lock size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={password}
          onChangeText={setPassword}
          placeholder="Entrez votre mot de passe"
          placeholderTextColor="rgba(255,255,255,0.3)"
          secureTextEntry={!showPwd}
        />
        <TouchableOpacity onPress={() => setShowPwd(!showPwd)}>
          {showPwd ? <EyeOff size={18} color="rgba(255,255,255,0.5)" /> : <Eye size={18} color="rgba(255,255,255,0.5)" />}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.loginBtn, { backgroundColor: '#6366F1' }]}
        onPress={handleAdminLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.loginBtnText}>Se connecter</Text>
        )}
      </TouchableOpacity>
    </Animated.View>
  );

  const renderAgencyLogin = () => (
    <Animated.View style={[styles.formContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <TouchableOpacity style={styles.backBtn} onPress={goBack}>
        <ArrowLeft size={20} color="rgba(255,255,255,0.7)" />
        <Text style={styles.backText}>Retour</Text>
      </TouchableOpacity>

      <View style={styles.formHeader}>
        <View style={[styles.formIconWrap, { backgroundColor: Colors.accent + '25' }]}>
          <Building2 size={28} color={Colors.accent} />
        </View>
        <Text style={styles.formTitle}>Espace Agence</Text>
        <Text style={styles.formSubtitle}>Connectez-vous avec vos identifiants</Text>
      </View>

      <Text style={styles.inputLabel}>Identifiant</Text>
      <View style={styles.inputRow}>
        <User size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={username}
          onChangeText={setUsername}
          placeholder="Identifiant fourni par l'admin"
          placeholderTextColor="rgba(255,255,255,0.3)"
          autoCapitalize="none"
        />
      </View>

      <Text style={styles.inputLabel}>Mot de passe</Text>
      <View style={styles.inputRow}>
        <Lock size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={password}
          onChangeText={setPassword}
          placeholder="Mot de passe fourni par l'admin"
          placeholderTextColor="rgba(255,255,255,0.3)"
          secureTextEntry={!showPwd}
        />
        <TouchableOpacity onPress={() => setShowPwd(!showPwd)}>
          {showPwd ? <EyeOff size={18} color="rgba(255,255,255,0.5)" /> : <Eye size={18} color="rgba(255,255,255,0.5)" />}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.loginBtn, { backgroundColor: Colors.accent }]}
        onPress={handleAgencyLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.loginBtnText}>Se connecter</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.registerLink}
        onPress={() => router.push('/register-agency' as any)}
      >
        <Text style={styles.registerLinkText}>
          Pas encore d'agence ?{' '}
          <Text style={styles.registerLinkBold}>Inscrire mon agence</Text>
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderClientLogin = () => (
    <Animated.View style={[styles.formContainer, { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }]}>
      <TouchableOpacity style={styles.backBtn} onPress={goBack}>
        <ArrowLeft size={20} color="rgba(255,255,255,0.7)" />
        <Text style={styles.backText}>Retour</Text>
      </TouchableOpacity>

      <View style={styles.formHeader}>
        <View style={[styles.formIconWrap, { backgroundColor: '#10B98125' }]}>
          <User size={28} color="#10B981" />
        </View>
        <Text style={styles.formTitle}>Espace Client</Text>
        <Text style={styles.formSubtitle}>Connectez-vous avec votre numero</Text>
      </View>

      <Text style={styles.inputLabel}>Numero de telephone</Text>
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

      <Text style={styles.inputLabel}>Mot de passe</Text>
      <View style={styles.inputRow}>
        <Lock size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={password}
          onChangeText={setPassword}
          placeholder="Entrez votre mot de passe"
          placeholderTextColor="rgba(255,255,255,0.3)"
          secureTextEntry={!showPwd}
        />
        <TouchableOpacity onPress={() => setShowPwd(!showPwd)}>
          {showPwd ? <EyeOff size={18} color="rgba(255,255,255,0.5)" /> : <Eye size={18} color="rgba(255,255,255,0.5)" />}
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[styles.loginBtn, { backgroundColor: '#10B981' }]}
        onPress={handleClientLogin}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.loginBtnText}>Se connecter</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.registerLink}
        onPress={() => router.push('/register-client' as any)}
      >
        <Text style={styles.registerLinkText}>
          Pas encore de compte ?{' '}
          <Text style={styles.registerLinkBold}>Creer un compte</Text>
        </Text>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A2B4A', '#0F1B30', '#0A1220']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.patternOverlay}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.patternCircle,
              {
                top: 60 + i * 120,
                left: i % 2 === 0 ? -40 : width - 60,
                opacity: 0.04,
                width: 120 + i * 20,
                height: 120 + i * 20,
              },
            ]}
          />
        ))}
      </View>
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
            <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
              <View style={styles.logoContainer}>
                <LinearGradient
                  colors={[Colors.accent, '#D4A854']}
                  style={styles.logoGradient}
                >
                  <Building2 size={32} color={Colors.white} />
                </LinearGradient>
              </View>
              <Text style={styles.appName}>ImmoConnect</Text>
              <Text style={styles.tagline}>Votre plateforme immobiliere</Text>
            </Animated.View>

            <View style={styles.contentArea}>
              {mode === 'select' && renderSelectMode()}
              {mode === 'admin-login' && renderAdminLogin()}
              {mode === 'agency-login' && renderAgencyLogin()}
              {mode === 'client-login' && renderClientLogin()}
            </View>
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
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
    gap: 12,
  },
  loadingText: {
    color: Colors.white,
    fontSize: 16,
  },
  patternOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  patternCircle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.white,
  },
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 36,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoGradient: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 6,
  },
  contentArea: {
    gap: 12,
  },
  selectLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '500' as const,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 12,
  },
  roleCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    marginBottom: 12,
  },
  roleIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleInfo: {
    flex: 1,
  },
  roleLabel: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  roleDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 3,
  },
  roleArrow: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  formContainer: {
    gap: 4,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 16,
    alignSelf: 'flex-start',
  },
  backText: {
    color: 'rgba(255,255,255,0.7)',
    fontSize: 14,
    fontWeight: '500' as const,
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
  loginBtn: {
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  loginBtnText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  registerLink: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 8,
  },
  registerLinkText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
  },
  registerLinkBold: {
    color: Colors.white,
    fontWeight: '700' as const,
  },
});
