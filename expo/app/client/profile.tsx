import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  Modal, TextInput, Switch, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  LogOut, User, Bell, Globe, HelpCircle, ChevronRight, Shield,
  Heart, MessageSquare, X, Check, Lock, Eye, EyeOff, Mail, Phone,
  ChevronDown, Edit3,
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import * as Haptics from 'expo-haptics';

type ModalType = 'profile' | 'security' | 'notifications' | 'language' | 'help' | null;

const LANGUAGES = [
  { code: 'fr', label: 'Francais', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'pt', label: 'Portugues', flag: '🇵🇹' },
];

const FAQ_ITEMS = [
  { q: 'Comment contacter une agence ?', a: 'Sur la page d\'un bien, appuyez sur "Contacter l\'agence" pour envoyer un message directement.' },
  { q: 'Comment ajouter un bien en favoris ?', a: 'Appuyez sur l\'icone coeur sur la page du bien pour l\'ajouter a vos favoris.' },
  { q: 'Comment rechercher un bien ?', a: 'Utilisez l\'onglet Explorer pour filtrer les biens par type, prix, ville, etc.' },
  { q: 'Comment contacter le support ?', a: 'Envoyez un email a support@immoapp.com ou appelez le +225 07 00 00 99.' },
];

export default function ClientProfile() {
  const { user, logout, updateUser } = useAuth();
  const { favorites, conversations } = useData();
  const router = useRouter();

  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editEmail, setEditEmail] = useState(user?.email ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);
  const [selectedLang, setSelectedLang] = useState('fr');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const [notifSettings, setNotifSettings] = useState({
    pushEnabled: true,
    emailEnabled: false,
    newProperties: true,
    priceChanges: true,
    messages: true,
  });

  const myConversations = useMemo(() =>
    conversations.filter(c => c.participantIds.includes(user?.id ?? '')),
    [conversations, user?.id]
  );

  const openModal = useCallback((type: ModalType) => {
    if (type === 'profile') {
      setEditName(user?.name ?? '');
      setEditEmail(user?.email ?? '');
      setEditPhone(user?.phone ?? '');
    }
    if (type === 'security') {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrentPwd(false);
      setShowNewPwd(false);
    }
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setActiveModal(type);
  }, [user]);

  const closeModal = useCallback(() => {
    setActiveModal(null);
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

  const handleSaveProfile = async () => {
    if (!editName.trim()) {
      Alert.alert('Erreur', 'Le nom est requis.');
      return;
    }
    if (!editEmail.trim()) {
      Alert.alert('Erreur', 'L\'email est requis.');
      return;
    }
    await updateUser({ name: editName.trim(), email: editEmail.trim(), phone: editPhone.trim() });
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Succes', 'Profil mis a jour avec succes.');
    closeModal();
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
    { icon: User, label: 'Mon Profil', subtitle: 'Modifier mes informations', action: () => openModal('profile') },
    { icon: Shield, label: 'Securite', subtitle: 'Mot de passe', action: () => openModal('security') },
    { icon: Bell, label: 'Notifications', subtitle: 'Gerer les alertes', action: () => openModal('notifications') },
    { icon: Globe, label: 'Langue', subtitle: LANGUAGES.find(l => l.code === selectedLang)?.label ?? 'Francais', action: () => openModal('language') },
    { icon: HelpCircle, label: 'Aide', subtitle: 'Centre d\'aide', action: () => openModal('help') },
  ];

  const renderModalContent = () => {
    switch (activeModal) {
      case 'profile':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <User size={24} color={Colors.primary} />
              <Text style={styles.modalTitle}>Mon Profil</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                <X size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nom complet</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Votre nom"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="votre@email.com"
              placeholderTextColor={Colors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Telephone</Text>
            <TextInput
              style={styles.input}
              value={editPhone}
              onChangeText={setEditPhone}
              placeholder="+225 07 00 00 00"
              placeholderTextColor={Colors.textLight}
              keyboardType="phone-pad"
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
              <Check size={18} color={Colors.white} />
              <Text style={styles.saveBtnText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        );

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
                <Text style={styles.toggleDesc}>Alertes sur votre appareil</Text>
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
                <Text style={styles.toggleDesc}>Recevoir des emails</Text>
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
                <Text style={styles.toggleLabel}>Nouveaux biens</Text>
                <Text style={styles.toggleDesc}>Quand un bien est publie</Text>
              </View>
              <Switch
                value={notifSettings.newProperties}
                onValueChange={() => handleToggleNotif('newProperties')}
                trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
                thumbColor={notifSettings.newProperties ? Colors.accent : Colors.textLight}
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Changements de prix</Text>
                <Text style={styles.toggleDesc}>Biens en favoris</Text>
              </View>
              <Switch
                value={notifSettings.priceChanges}
                onValueChange={() => handleToggleNotif('priceChanges')}
                trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
                thumbColor={notifSettings.priceChanges ? Colors.accent : Colors.textLight}
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Messages</Text>
                <Text style={styles.toggleDesc}>Reponses des agences</Text>
              </View>
              <Switch
                value={notifSettings.messages}
                onValueChange={() => handleToggleNotif('messages')}
                trackColor={{ false: Colors.border, true: Colors.success + '60' }}
                thumbColor={notifSettings.messages ? Colors.success : Colors.textLight}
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
            <Text style={styles.avatarText}>{user?.name?.charAt(0) ?? 'U'}</Text>
          </View>
          <Text style={styles.profileName}>{user?.name}</Text>
          <Text style={styles.profileEmail}>{user?.email}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>Client</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <TouchableOpacity
            style={styles.statBox}
            onPress={() => router.push('/client/favorites' as any)}
          >
            <Heart size={16} color="#EF4444" />
            <Text style={styles.statValue}>{favorites.length}</Text>
            <Text style={styles.statLabel}>Favoris</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.statBox}
            onPress={() => router.push('/client/messages' as any)}
          >
            <MessageSquare size={16} color={Colors.primary} />
            <Text style={styles.statValue}>{myConversations.length}</Text>
            <Text style={styles.statLabel}>Discussions</Text>
          </TouchableOpacity>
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
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  profileEmail: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  roleBadge: {
    backgroundColor: '#10B98115',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  roleText: {
    fontSize: 12,
    color: '#10B981',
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
    marginBottom: 20,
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
