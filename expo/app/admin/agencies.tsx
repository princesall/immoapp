import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { CheckCircle, Clock, XCircle, Trash2, X, Search, Key, Copy, Eye } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import { useAuth } from '@/context/AuthContext';
import AgencyCard from '@/components/AgencyCard';
import { Agency } from '@/types';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

type FilterType = 'all' | 'pending' | 'approved' | 'rejected';

const filters: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'pending', label: 'En attente' },
  { key: 'approved', label: 'Approuvees' },
  { key: 'rejected', label: 'Rejetees' },
];

export default function AgenciesScreen() {
  const { agencies, approveAgency, rejectAgency, deleteAgency } = useData();
  const { generateAgencyCredentials, getAgencyCredentials } = useAuth();
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [showCredModal, setShowCredModal] = useState(false);
  const [credUsername, setCredUsername] = useState('');
  const [credPassword, setCredPassword] = useState('');
  const [credAgencyName, setCredAgencyName] = useState('');

  const filteredAgencies = useMemo(() => {
    let result = agencies;
    if (filter !== 'all') result = result.filter(a => a.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(a =>
        a.name.toLowerCase().includes(q) || a.email.toLowerCase().includes(q)
      );
    }
    return result;
  }, [agencies, filter, search]);

  const handleApprove = useCallback(async (id: string) => {
    const agency = agencies.find(a => a.id === id);
    if (!agency) return;

    Alert.alert(
      'Approuver',
      `Voulez-vous approuver l'agence "${agency.name}" ? Des identifiants de connexion seront generes automatiquement.`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Approuver',
          onPress: async () => {
            approveAgency(id);
            const creds = await generateAgencyCredentials(id, agency.name, agency.email);
            if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setCredAgencyName(agency.name);
            setCredUsername(creds.username);
            setCredPassword(creds.password);
            setShowCredModal(true);
          },
        },
      ]
    );
  }, [agencies, approveAgency, generateAgencyCredentials]);

  const handleReject = useCallback((id: string) => {
    Alert.alert('Rejeter', 'Voulez-vous rejeter cette agence ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Rejeter', style: 'destructive', onPress: () => rejectAgency(id) },
    ]);
  }, [rejectAgency]);

  const handleDelete = useCallback((id: string, name: string) => {
    Alert.alert(
      'Supprimer',
      `Supprimer l'agence "${name}" et tous ses biens ? Cette action est irreversible.`,
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Supprimer', style: 'destructive', onPress: () => deleteAgency(id) },
      ]
    );
  }, [deleteAgency]);

  const handleViewCredentials = useCallback((agencyId: string, agencyName: string) => {
    const creds = getAgencyCredentials(agencyId);
    if (creds) {
      setCredAgencyName(agencyName);
      setCredUsername(creds.username);
      setCredPassword(creds.password);
      setShowCredModal(true);
    } else {
      Alert.alert('Info', 'Aucun identifiant genere pour cette agence.');
    }
  }, [getAgencyCredentials]);

  const renderAgency = useCallback(({ item }: { item: Agency }) => {
    const hasCreds = !!getAgencyCredentials(item.id);
    return (
      <View>
        <AgencyCard
          agency={item}
          onApprove={handleApprove}
          onReject={handleReject}
        />
        <View style={styles.actionRow}>
          {item.status === 'approved' && hasCreds && (
            <TouchableOpacity
              style={styles.viewCredsBtn}
              onPress={() => handleViewCredentials(item.id, item.name)}
            >
              <Key size={14} color={Colors.primary} />
              <Text style={styles.viewCredsText}>Voir identifiants</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={styles.deleteBtn}
            onPress={() => handleDelete(item.id, item.name)}
          >
            <Trash2 size={14} color={Colors.error} />
            <Text style={styles.deleteText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [handleApprove, handleReject, handleDelete, handleViewCredentials, getAgencyCredentials]);

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Search size={16} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher une agence..."
            placeholderTextColor={Colors.textLight}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={16} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.filterRow}>
        {filters.map(f => (
          <TouchableOpacity
            key={f.key}
            style={[styles.filterChip, filter === f.key && styles.filterChipActive]}
            onPress={() => setFilter(f.key)}
          >
            <Text style={[styles.filterText, filter === f.key && styles.filterTextActive]}>
              {f.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filteredAgencies}
        keyExtractor={item => item.id}
        renderItem={renderAgency}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>Aucune agence</Text>
            <Text style={styles.emptyText}>
              Les agences qui s'inscrivent apparaitront ici
            </Text>
          </View>
        }
      />

      <Modal visible={showCredModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Key size={22} color={Colors.accent} />
              <Text style={styles.modalTitle}>Identifiants generes</Text>
              <TouchableOpacity onPress={() => setShowCredModal(false)}>
                <X size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <View style={styles.credCard}>
              <Text style={styles.credAgencyName}>{credAgencyName}</Text>

              <View style={styles.credRow}>
                <Text style={styles.credLabel}>Identifiant</Text>
                <View style={styles.credValueRow}>
                  <Text style={styles.credValue}>{credUsername}</Text>
                </View>
              </View>

              <View style={styles.credRow}>
                <Text style={styles.credLabel}>Mot de passe</Text>
                <View style={styles.credValueRow}>
                  <Text style={styles.credValue}>{credPassword}</Text>
                </View>
              </View>
            </View>

            <View style={styles.credNotice}>
              <Text style={styles.credNoticeText}>
                Communiquez ces identifiants a l'agence par email ou telephone.
                L'agence pourra les utiliser pour se connecter.
              </Text>
            </View>

            <TouchableOpacity
              style={styles.closeBtn}
              onPress={() => setShowCredModal(false)}
            >
              <Text style={styles.closeBtnText}>Fermer</Text>
            </TouchableOpacity>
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
  searchSection: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 10,
  },
  searchBar: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
  },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  filterText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  filterTextActive: {
    color: Colors.white,
  },
  list: {
    padding: 16,
    paddingTop: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
    marginTop: -6,
    marginBottom: 16,
    paddingVertical: 8,
  },
  viewCredsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  viewCredsText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600' as const,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  deleteText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '500' as const,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: Colors.overlay,
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.white,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    gap: 10,
  },
  modalTitle: {
    flex: 1,
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  credCard: {
    backgroundColor: Colors.primary + '08',
    borderRadius: 16,
    padding: 20,
    gap: 14,
    borderWidth: 1,
    borderColor: Colors.primary + '15',
  },
  credAgencyName: {
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.primary,
    marginBottom: 4,
  },
  credRow: {
    gap: 4,
  },
  credLabel: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  credValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.white,
    borderRadius: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  credValue: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700' as const,
    color: Colors.text,
    letterSpacing: 1,
  },
  credNotice: {
    backgroundColor: Colors.warningLight,
    borderRadius: 12,
    padding: 14,
    marginTop: 16,
  },
  credNoticeText: {
    fontSize: 13,
    color: Colors.warning,
    lineHeight: 20,
    fontWeight: '500' as const,
  },
  closeBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
});
