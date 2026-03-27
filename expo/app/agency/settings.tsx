import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert,
  Modal, TextInput, Switch, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  LogOut, Building2, Bell, Globe, HelpCircle, ChevronRight, Phone, Home,
  MessageSquare, X, Check, Lock, Eye, EyeOff, Mail, MapPin, ChevronDown, Edit3,
} from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import * as Haptics from 'expo-haptics';

type ModalType = 'profile' | 'contact' | 'notifications' | 'language' | 'help' | null;

const LANGUAGES = [
  { code: 'fr', label: 'Francais', flag: '🇫🇷' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'pt', label: 'Portugues', flag: '🇵🇹' },
];

const FAQ_ITEMS = [
  { q: 'Comment publier un bien ?', a: 'Allez dans l\'onglet Biens et appuyez sur le bouton "+" pour ajouter un nouveau bien immobilier.' },
  { q: 'Comment modifier un bien publie ?', a: 'Trouvez le bien dans votre liste, appuyez dessus puis utilisez les options de modification.' },
  { q: 'Comment changer le statut d\'un bien ?', a: 'Depuis la liste de vos biens, vous pouvez marquer un bien comme loue, vendu ou disponible.' },
  { q: 'Comment contacter le support ?', a: 'Envoyez un email a support@immoapp.com ou appelez le +225 07 00 00 99.' },
];

export default function AgencySettings() {
  const { user, logout, updateUser } = useAuth();
  const { properties, conversations } = useData();
  const router = useRouter();

  const [activeModal, setActiveModal] = useState<ModalType>(null);
  const [editName, setEditName] = useState(user?.name ?? '');
  const [editEmail, setEditEmail] = useState(user?.email ?? '');
  const [editPhone, setEditPhone] = useState(user?.phone ?? '');
  const [editAddress, setEditAddress] = useState('Abidjan, Cocody');
  const [editDescription, setEditDescription] = useState('Agence immobiliere de confiance');
  const [selectedLang, setSelectedLang] = useState('fr');
  const [expandedFaq, setExpandedFaq] = useState<number | null>(null);

  const [notifSettings, setNotifSettings] = useState({
    pushEnabled: true,
    emailEnabled: true,
    newMessage: true,
    propertyViews: true,
    statusUpdates: true,
  });

  const myStats = useMemo(() => {
    const myProps = properties.filter(p => p.agencyId === user?.id);
    const myConvs = conversations.filter(c => c.participantIds.includes(user?.id ?? ''));
    return {
      properties: myProps.length,
      messages: myConvs.length,
      available: myProps.filter(p => p.status === 'available').length,
    };
  }, [properties, conversations, user?.id]);

  const openModal = useCallback((type: ModalType) => {
    if (type === 'profile') {
      setEditName(user?.name ?? '');
      setEditEmail(user?.email ?? '');
    }
    if (type === 'contact') {
      setEditPhone(user?.phone ?? '');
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
      Alert.alert('Erreur', 'Le nom de l\'agence est requis.');
      return;
    }
    if (!editEmail.trim()) {
      Alert.alert('Erreur', 'L\'email est requis.');
      return;
    }
    await updateUser({ name: editName.trim(), email: editEmail.trim() });
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Succes', 'Profil mis a jour avec succes.');
    closeModal();
  };

  const handleSaveContact = async () => {
    if (!editPhone.trim()) {
      Alert.alert('Erreur', 'Le numero de telephone est requis.');
      return;
    }
    await updateUser({ phone: editPhone.trim() });
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Succes', 'Coordonnees mises a jour avec succes.');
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
    { icon: Building2, label: 'Profil Agence', subtitle: 'Modifier les informations', action: () => openModal('profile') },
    { icon: Phone, label: 'Contact', subtitle: user?.phone ?? 'Telephone et adresse', action: () => openModal('contact') },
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
              <Building2 size={24} color={Colors.accent} />
              <Text style={styles.modalTitle}>Profil Agence</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                <X size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nom de l'agence</Text>
            <TextInput
              style={styles.input}
              value={editName}
              onChangeText={setEditName}
              placeholder="Nom de l'agence"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.inputLabel}>Email</Text>
            <TextInput
              style={styles.input}
              value={editEmail}
              onChangeText={setEditEmail}
              placeholder="email@agence.com"
              placeholderTextColor={Colors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              value={editDescription}
              onChangeText={setEditDescription}
              placeholder="Decrivez votre agence..."
              placeholderTextColor={Colors.textLight}
              multiline
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveProfile}>
              <Check size={18} color={Colors.white} />
              <Text style={styles.saveBtnText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        );

      case 'contact':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Phone size={24} color={Colors.accent} />
              <Text style={styles.modalTitle}>Coordonnees</Text>
              <TouchableOpacity onPress={closeModal} style={styles.modalClose}>
                <X size={22} color={Colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Telephone</Text>
            <TextInput
              style={styles.input}
              value={editPhone}
              onChangeText={setEditPhone}
              placeholder="+225 07 00 00 00"
              placeholderTextColor={Colors.textLight}
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>Adresse</Text>
            <TextInput
              style={styles.input}
              value={editAddress}
              onChangeText={setEditAddress}
              placeholder="Adresse de l'agence"
              placeholderTextColor={Colors.textLight}
            />

            <TouchableOpacity style={styles.saveBtn} onPress={handleSaveContact}>
              <Check size={18} color={Colors.white} />
              <Text style={styles.saveBtnText}>Enregistrer</Text>
            </TouchableOpacity>
          </View>
        );

      case 'notifications':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Bell size={24} color={Colors.accent} />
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
                trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
                thumbColor={notifSettings.pushEnabled ? Colors.accent : Colors.textLight}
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
                trackColor={{ false: Colors.border, true: Colors.accent + '60' }}
                thumbColor={notifSettings.emailEnabled ? Colors.accent : Colors.textLight}
              />
            </View>

            <Text style={[styles.sectionTitle, { marginTop: 16 }]}>Alertes</Text>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Nouveaux messages</Text>
                <Text style={styles.toggleDesc}>Quand un client vous contacte</Text>
              </View>
              <Switch
                value={notifSettings.newMessage}
                onValueChange={() => handleToggleNotif('newMessage')}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={notifSettings.newMessage ? Colors.primary : Colors.textLight}
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Vues des biens</Text>
                <Text style={styles.toggleDesc}>Quand un bien est consulte</Text>
              </View>
              <Switch
                value={notifSettings.propertyViews}
                onValueChange={() => handleToggleNotif('propertyViews')}
                trackColor={{ false: Colors.border, true: Colors.primary + '60' }}
                thumbColor={notifSettings.propertyViews ? Colors.primary : Colors.textLight}
              />
            </View>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Text style={styles.toggleLabel}>Mises a jour de statut</Text>
                <Text style={styles.toggleDesc}>Validation par l'admin</Text>
              </View>
              <Switch
                value={notifSettings.statusUpdates}
                onValueChange={() => handleToggleNotif('statusUpdates')}
                trackColor={{ false: Colors.border, true: Colors.success + '60' }}
                thumbColor={notifSettings.statusUpdates ? Colors.success : Colors.textLight}
              />
            </View>
          </View>
        );

      case 'language':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <Globe size={24} color={Colors.accent} />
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
                {selectedLang === lang.code && <Check size={20} color={Colors.accent} />}
              </TouchableOpacity>
            ))}
          </View>
        );

      case 'help':
        return (
          <View style={styles.modalBody}>
            <View style={styles.modalHeader}>
              <HelpCircle size={24} color={Colors.accent} />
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
            <Text style={styles.roleText}>Agence Immobiliere</Text>
          </View>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Home size={16} color={Colors.accent} />
            <Text style={styles.statValue}>{myStats.properties}</Text>
            <Text style={styles.statLabel}>Biens</Text>
          </View>
          <View style={styles.statBox}>
            <MessageSquare size={16} color={Colors.primary} />
            <Text style={styles.statValue}>{myStats.messages}</Text>
            <Text style={styles.statLabel}>Discussions</Text>
          </View>
          <View style={styles.statBox}>
            <Building2 size={16} color={Colors.success} />
            <Text style={styles.statValue}>{myStats.available}</Text>
            <Text style={styles.statLabel}>Actifs</Text>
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
                  <Icon size={20} color={Colors.accent} />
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
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: Colors.accent,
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
    backgroundColor: Colors.accent + '15',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 20,
    marginTop: 10,
  },
  roleText: {
    fontSize: 12,
    color: Colors.accent,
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
    backgroundColor: Colors.accent + '10',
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
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.accent,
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
    backgroundColor: Colors.accent + '12',
    borderWidth: 1.5,
    borderColor: Colors.accent + '40',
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
    color: Colors.accent,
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
