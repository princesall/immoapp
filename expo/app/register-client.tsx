import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator, Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, User, Phone, Mail, Lock, Eye, EyeOff, Building2, CheckCircle } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';

type Step = 'form' | 'verify';

export default function RegisterClientScreen() {
  const router = useRouter();
  const { registerClient, verifySmsCode, resendSmsCode } = useAuth();

  const [step, setStep] = useState<Step>('form');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const [smsCode, setSmsCode] = useState('');
  const [displayCode, setDisplayCode] = useState('');
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  useEffect(() => {
    if (step === 'verify' && countdown > 0) {
      const timer = setTimeout(() => setCountdown(c => c - 1), 1000);
      return () => clearTimeout(timer);
    }
    if (countdown === 0) setCanResend(true);
  }, [step, countdown]);

  const handleRegister = async () => {
    if (!name.trim()) {
      Alert.alert('Erreur', 'Le nom est requis.');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('Erreur', 'Le numero de telephone est requis.');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Erreur', 'Le mot de passe doit contenir au moins 6 caracteres.');
      return;
    }
    if (password !== confirmPwd) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }

    setLoading(true);
    const result = await registerClient(name.trim(), phone.trim(), email.trim(), password);
    setLoading(false);

    if (result.success) {
      if (result.code) {
        setDisplayCode(result.code);
      }
      setStep('verify');
      setCountdown(60);
      setCanResend(false);
    } else {
      Alert.alert('Erreur', result.error ?? 'Inscription echouee.');
    }
  };

  const handleVerify = async () => {
    if (smsCode.length !== 4) {
      Alert.alert('Erreur', 'Veuillez entrer le code a 4 chiffres.');
      return;
    }
    setLoading(true);
    const result = await verifySmsCode(phone.trim(), smsCode);
    setLoading(false);

    if (result.success) {
      Alert.alert('Bienvenue !', 'Votre compte a ete cree avec succes.', [
        { text: 'Continuer', onPress: () => router.replace('/client/explore' as any) },
      ]);
    } else {
      Alert.alert('Erreur', result.error ?? 'Verification echouee.');
    }
  };

  const handleResend = async () => {
    const result = await resendSmsCode(phone.trim());
    if (result.success && result.code) {
      setDisplayCode(result.code);
      setCountdown(60);
      setCanResend(false);
      Alert.alert('Code renvoye', 'Un nouveau code a ete envoye.');
    }
  };

  const renderForm = () => (
    <View style={styles.formSection}>
      <View style={styles.formHeader}>
        <View style={[styles.formIconWrap, { backgroundColor: '#10B98125' }]}>
          <User size={28} color="#10B981" />
        </View>
        <Text style={styles.formTitle}>Creer un compte</Text>
        <Text style={styles.formSubtitle}>Inscrivez-vous pour explorer les biens</Text>
      </View>

      <Text style={styles.inputLabel}>Nom complet *</Text>
      <View style={styles.inputRow}>
        <User size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={name}
          onChangeText={setName}
          placeholder="Votre nom complet"
          placeholderTextColor="rgba(255,255,255,0.3)"
        />
      </View>

      <Text style={styles.inputLabel}>Numero de telephone *</Text>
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

      <Text style={styles.inputLabel}>Email (optionnel)</Text>
      <View style={styles.inputRow}>
        <Mail size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={email}
          onChangeText={setEmail}
          placeholder="votre@email.com"
          placeholderTextColor="rgba(255,255,255,0.3)"
          keyboardType="email-address"
          autoCapitalize="none"
        />
      </View>

      <Text style={styles.inputLabel}>Mot de passe *</Text>
      <View style={styles.inputRow}>
        <Lock size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={password}
          onChangeText={setPassword}
          placeholder="Min. 6 caracteres"
          placeholderTextColor="rgba(255,255,255,0.3)"
          secureTextEntry={!showPwd}
        />
        <TouchableOpacity onPress={() => setShowPwd(!showPwd)}>
          {showPwd ? <EyeOff size={18} color="rgba(255,255,255,0.5)" /> : <Eye size={18} color="rgba(255,255,255,0.5)" />}
        </TouchableOpacity>
      </View>

      <Text style={styles.inputLabel}>Confirmer le mot de passe *</Text>
      <View style={styles.inputRow}>
        <Lock size={18} color="rgba(255,255,255,0.4)" />
        <TextInput
          style={styles.textInput}
          value={confirmPwd}
          onChangeText={setConfirmPwd}
          placeholder="Confirmez le mot de passe"
          placeholderTextColor="rgba(255,255,255,0.3)"
          secureTextEntry
        />
      </View>

      <TouchableOpacity
        style={styles.submitBtn}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.submitBtnText}>S'inscrire</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.loginLink}
        onPress={() => router.back()}
      >
        <Text style={styles.loginLinkText}>
          Deja un compte ?{' '}
          <Text style={styles.loginLinkBold}>Se connecter</Text>
        </Text>
      </TouchableOpacity>
    </View>
  );

  const renderVerify = () => (
    <View style={styles.verifySection}>
      <View style={styles.formHeader}>
        <View style={[styles.formIconWrap, { backgroundColor: '#10B98125' }]}>
          <CheckCircle size={28} color="#10B981" />
        </View>
        <Text style={styles.formTitle}>Verification SMS</Text>
        <Text style={styles.formSubtitle}>
          Un code a ete envoye au {phone}
        </Text>
      </View>

      {displayCode ? (
        <View style={styles.codeDisplay}>
          <Text style={styles.codeDisplayLabel}>Code de verification (demo)</Text>
          <Text style={styles.codeDisplayValue}>{displayCode}</Text>
        </View>
      ) : null}

      <Text style={styles.inputLabel}>Code de verification</Text>
      <View style={styles.inputRow}>
        <TextInput
          style={[styles.textInput, { textAlign: 'center', fontSize: 24, letterSpacing: 8 }]}
          value={smsCode}
          onChangeText={(t) => setSmsCode(t.replace(/[^0-9]/g, '').substring(0, 4))}
          placeholder="0000"
          placeholderTextColor="rgba(255,255,255,0.3)"
          keyboardType="number-pad"
          maxLength={4}
        />
      </View>

      <TouchableOpacity
        style={styles.submitBtn}
        onPress={handleVerify}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={Colors.white} />
        ) : (
          <Text style={styles.submitBtnText}>Verifier</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.resendBtn, !canResend && styles.resendBtnDisabled]}
        onPress={handleResend}
        disabled={!canResend}
      >
        <Text style={[styles.resendText, !canResend && styles.resendTextDisabled]}>
          {canResend ? 'Renvoyer le code' : `Renvoyer dans ${countdown}s`}
        </Text>
      </TouchableOpacity>
    </View>
  );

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

              {step === 'form' && renderForm()}
              {step === 'verify' && renderVerify()}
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
  formSection: {
    gap: 4,
  },
  verifySection: {
    gap: 4,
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
    backgroundColor: '#10B981',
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
  },
  loginLinkText: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
  },
  loginLinkBold: {
    color: Colors.white,
    fontWeight: '700' as const,
  },
  codeDisplay: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.25)',
  },
  codeDisplayLabel: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '500' as const,
    marginBottom: 6,
  },
  codeDisplayValue: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: '#10B981',
    letterSpacing: 8,
  },
  resendBtn: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 12,
  },
  resendBtnDisabled: {
    opacity: 0.5,
  },
  resendText: {
    fontSize: 14,
    color: Colors.white,
    fontWeight: '600' as const,
  },
  resendTextDisabled: {
    color: 'rgba(255,255,255,0.4)',
  },
});
