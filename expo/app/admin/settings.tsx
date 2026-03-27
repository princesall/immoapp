import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  Modal, TextInput, Switch, Platform, Animated,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  LogOut, Shield, Bell, Globe, HelpCircle, ChevronRight,
  RotateCcw, Users, Home, X, Check, Lock, Mail, Eye, EyeOff,
  ChevronDown, MessageSquare, Info,
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import * as Haptics from 'expo-haptics';

type ModalType = 'security' | 'notifications' | 'language' | 'help' | null;

const LANGUAGES = [
  { code: 'fr', label: 'Francais', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'pt', label: 'Portugues', flag: '🇵🇹' },
];

const FAQ_ITEMS = [
  { q: 'Comment approuver une agence ?', a: 'Allez dans le tableau de bord, trouvez l\'agence en attente et appuyez sur "Approuver".' },
  { q: 'Comment reinitialiser les donnees ?', a: 'Allez dans Parametres > Reinitialiser les donnees. Attention, cette action est irreversible.' },
  { q: 'Comment contacter le support ?', a: 'Envoyez un email a support@immoapp.com ou appelez le +225 07 00 00 99.' },
  { q: 'Comment gerer les biens des agences ?', a: 'Vous pouvez voir tous les biens depuis le tableau de bord admin et prendre des actions si necessaire.' },
];

export default function AdminSettings() {
  const { user, logout, updateUser } = useAuth();
  const { stats, resetData } = useData();
  const router = useRouter();

  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [selectedLang, setSelectedLang] = useState('fr');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const [notifSettings, setNotifSettings] = useState({
    pushEnabled: true,
    emailEnabled: true,
    newAgency: true,
    newProperty: true,
    systemAlerts: true,
  });

  const openModal = useCallback((type: ModalType) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveModal(type);
  }, []);

  const closeModal = useCallback(() => {
    setActiveModal(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setShowCurrentPwd(false);
    setShowNewPwd(false);
  }, []);

  const handleLogout = () => {
    Alert.alert('Deconnexion', 'Voulez-vous vous deconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      {
        text: 'Deconnexion',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/');
        },
      },
    ]);
  };

  const handleResetData = () => {
    Alert.alert(
      'Reinitialiser les donnees',
      'Toutes les donnees seront remises a zero. Cette action est irreversible.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Reinitialiser',
          style: 'destructive',
          onPress: async () => {
            await resetData();
            Alert.alert('Succes', 'Donnees reinitialisees avec succes.');
          },
        },
      ]
    );
  };

  const handleChangePassword = () => {
    if (!currentPassword.trim()) {
      Alert.alert('Erreur', 'Veuillez saisir votre mot de passe actuel.');
      return;
    }
    if (newPassword.length < 6) {
      Alert.alert('Erreur', 'Le nouveau mot de passe doit contenir au moins 6 caracteres.');
      return;
    }
    if (newPassword !== confirmPassword) {
      Alert.alert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Succes', 'Votre mot de passe a ete modifie avec succes.');
    closeModal();
  };

  const handleToggleNotif = (key: keyof typeof notifSettings) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNotifSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const handleSelectLang = (code: string) => {
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setSelectedLang(code);
    const lang = LANGUAGES.find(l => l.code === code);
    Alert.alert('Langue', `Langue changee en ${lang?.label ?? code}.`);
    closeModal();
  };

  const menuItems = [
    { icon: Shield, label: 'Securite', subtitle: 'Mot de passe et authentification', action: () => openModal('security') },
    { icon: Bell, label: 'Notifications', subtitle: 'Gerer les alertes', action: () => openModal('notifications') },
    { icon: Globe, label: 'Langue', subtitle: LANGUAGES.find(l => l.code === selectedLang)?.label ?? 'Francais', action: () => openModal('language') },
    { icon: HelpCircle, label: 'Aide', subtitle: 'Centre d\'aide', action: () => openModal('help') },
  ];

  const renderModalContent = () => {
    switch (activeModal) {
      case 'security':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Shield size={24} color={Colors.primary} />
              <Text style={styles.modalTitle}>Securite</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                <X size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Mot de passe actuel</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                value={currentPassword}
                onChangeText={setCurrentPassword}
                secureTextEntry={!showCurrentPwd}
                placeholder="Entrez votre mot de passe"
                placeholderTextColor={Colors.textLight}
              />
              <TouchableOpacity onPress={() => setShowCurrentPwd(!showCurrentPwd)} style={styles.eyeBtn}>
                {showCurrentPwd ? <EyeOff size={18} color={Colors.textSecondary} /> : <Eye size={18} color={Colors.textSecondary} />}
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nouveau mot de passe</Text>
            <View style={styles.passwordRow}>
              <TextInput
                style={styles.passwordInput}
                value={newPassword}
                onChangeText={setNewPassword}
                secureTextEntry={!showNewPwd}
                placeholder="Min. 6 caracteres"
                placeholderTextColor={Colors.textLight}
              />
              <TouchableOpacity onPress={() => setShowNewPwd(!showNewPwd)} style={styles.eyeBtn}>
                {showNewPwd ? <EyeOff size={18} color={Colors.textSecondary} /> : <Eye size={18} color={Colors.textSecondary} />}
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Confirmer le mot de passe</Text>
            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              secureTextEntry
              placeholder="Confirmez le mot de passe"
              placeholderTextColor={Colors.textLight}
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleChangePassword}>
              <Lock size={18} color={Colors.white} />
              <Text style={styles.saveBtnText}>Changer le mot de passe</Text>
            </TouchableOpacity>
          </View>
        );

      case 'notifications':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Bell size={24} color={Colors.primary} />
              <Text style={styles.modalTitle}>Notifications</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                <X size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>General</Text>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Notifications push</Text>
                <Text style={styles.toggleDesc}>Recevoir des alertes sur votre appareil</Text>
              </View>
              <Switch
                value={notifSettings.pushEnabled}
                onValueChange={() => handleToggleNotif('pushEnabled')}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={notifSettings.pushEnabled ? Colors.primary : Colors.textLight}
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Notifications email</Text>
                <Text style={styles.toggleDesc}>Recevoir des emails de notification</Text>
              </View>
              <Switch
                value={notifSettings.emailEnabled}
                onValueChange={() => handleToggleNotif('emailEnabled')}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={notifSettings.emailEnabled ? Colors.primary : Colors.textLight}
              />
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Alertes</Text>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Nouvelles agences</Text>
                <Text style={styles.toggleDesc}>Quand une agence s'inscrit</Text>
              </View>
              <Switch
                value={notifSettings.newAgency}
                onValueChange={() => handleToggleNotif('newAgency')}
                trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
                thumbColor={notifSettings.newAgency ? Colors.accent : Colors.textLight}
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Nouveaux biens</Text>
                <Text style={styles.toggleDesc}>Quand un bien est publie</Text>
              </View>
              <Switch
                value={notifSettings.newProperty}
                onValueChange={() => handleToggleNotif('newProperty')}
                trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
                thumbColor={notifSettings.newProperty ? Colors.accent : Colors.textLight}
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Alertes systeme</Text>
                <Text style={styles.toggleDesc}>Erreurs et maintenance</Text>
              </View>
              <Switch
                value={notifSettings.systemAlerts}
                onValueChange={() => handleToggleNotif('systemAlerts')}
                trackColor={{ false: Colors.border, true: Colors.error + '60' }}
                thumbColor={notifSettings.systemAlerts ? Colors.error : Colors.textLight}
              />
            </View>
          </View>
        );

      case 'language':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Globe size={24} color={Colors.primary} />
              <Text style={styles.modalTitle}>Langue</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                <X size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            {LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                style={[styles.langOption, selectedLang === lang.code && styles.langOptionActive]}
                onPress={() => handleSelectLang(lang.code)}
              >
                <Text style={styles.langFlag}>{lang.flag}</Text>
                <Text style={[styles.langLabel, selectedLang === lang.code && styles.langLabelActive]}>
                  {lang.label}
                </Text>
                {selectedLang === lang.code && <Check size={20} color={Colors.primary} />}
              </TouchableOpacity>
            ))}
          </View>
        );

      case 'help':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <HelpCircle size={24} color={Colors.primary} />
              <Text style={styles.modalTitle}>Centre d'aide</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                <X size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <View style={styles.helpContact}>
              <Mail size={16} color={Colors.accent} />
              <Text style={styles.helpContactText}>support@immoapp.com</Text>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 12 }]}>Questions frequentes</Text>
            {FAQ_ITEMS.map((item, index) => (
              <TouchableOpacity
                key={index}
                style={styles.faqItem}
                onPress={() => setExpandedFaq(expandedFaq === index ? null : index)}
                activeOpacity={0.7}
              >
                <View style={styles.faqHeader}>
                  <Text style={styles.faqQuestion}>{item.q}</Text>
                  <ChevronDown
                    size={18}
                    color={Colors.textSecondary}
                    style={{ transform: [{ rotate: expandedFaq === index ? '180deg' : '0deg' }] }}
                  />
                </View>
                {expandedFaq === index && (
                  <Text style={styles.faqAnswer}>{item.a}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.profileCard}>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>{user?.name?.charAt(0) ?? 'A'}</Text>
          </View>
          <Text style={styles.profileName}>{user?.name}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>Administrateur</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Users size={16} color={Colors.primary} />
            <Text style={styles.statValue}>{stats.totalAgencies}</Text>
            <Text style={styles.statLabel}>Agences</Text>
          </View>
          <View style={styles.statBox}>
            <Home size={16} color={Colors.accent} />
            <Text style={styles.statValue}>{stats.totalProperties}</Text>
            <Text style={styles.statLabel}>Biens</Text>
          </View>
          <View style={styles.statBox}>
            <Shield size={16} color={Colors.success} />
            <Text style={styles.statValue}>{stats.approvedAgencies}</Text>
            <Text style={styles.statLabel}>Actives</Text>
          </View>
        </View>

        <View style={styles.menuSection}>
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={index}
                style={[styles.menuItem, index === menuItems.length - 1 && { borderBottomWidth: 0 }]}
                activeOpacity={0.7}
                onPress={item.action}
              >
                <View style={styles.menuIconWrap}>
                  <Icon size={20} color={Colors.primary} />
                </View>
                <View style={styles.menuInfo}>
                  <Text style={styles.menuLabel}>{item.label}</Text>
                  <Text style={styles.menuSubtitle}>{item.subtitle}</Text>
                </View>
                <ChevronRight size={18} color={Colors.textLight} />
              </TouchableOpacity>
            );
          })}
        </View>

        <TouchableOpacity style={styles.resetBtn} onPress={handleResetData} testID="reset-data-btn">
          <RotateCcw size={18} color={Colors.warning} />
          <Text style={styles.resetText}>Reinitialiser les donnees</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} testID="logout-btn">
          <LogOut size={20} color={Colors.error} />
          <Text style={styles.logoutText}>Se deconnecter</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={activeModal !== null}
        animationType="slide"
        transparent
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalBackdrop} onPress={closeModal} activeOpacity={1} />
          <View style={styles.modalContainer}>
            <View style={styles.modalHandle} />
            <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
              {renderModalContent()}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  avatarCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  profileName: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  profileEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  roleBadge: {
    backgroundColor: Colors.primary + '15',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  roleText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 20,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    alignItems: 'center',
    gap: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  menuSection: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  menuIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.primary + '10',
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuInfo: {
    flex: 1,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  menuSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.warningLight,
    paddingVertical: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  resetText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.warning,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.errorLight,
    paddingVertical: 14,
    borderRadius: 14,
  },
  logoutText: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.error,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: Colors.overlay,
  },
  modalContainer: {
    backgroundColor: Colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '85%',
    paddingBottom: 30,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 4,
  },
  modalBody: {
    padding: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  modalTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  modalClose: {
    padding: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    marginBottom: 6,
    marginTop: 12,
  },
  input: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  passwordInput: {
    flex: 1,
    padding: 14,
    fontSize: 15,
    color: Colors.text,
  },
  eyeBtn: {
    padding: 14,
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 24,
  },
  saveBtnText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700' as const,
    color: Colors.textSecondary,
    textTransform: 'uppercase' as const,
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border + '60',
  },
  toggleInfo: {
    flex: 1,
    marginRight: 12,
  },
  toggleLabel: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  toggleDesc: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  langOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    borderRadius: 14,
    marginBottom: 8,
    backgroundColor: Colors.inputBg,
  },
  langOptionActive: {
    backgroundColor: Colors.primary + '12',
    borderWidth: 1.5,
    borderColor: Colors.primary + '40',
  },
  langFlag: {
    fontSize: 24,
  },
  langLabel: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  langLabelActive: {
    color: Colors.primary,
  },
  helpContact: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.accent + '12',
    padding: 14,
    borderRadius: 12,
  },
  helpContactText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.accent,
  },
  faqItem: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
  },
  faqHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  faqQuestion: {
    flex: 1,
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  faqAnswer: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 10,
    lineHeight: 20,
  },
});
