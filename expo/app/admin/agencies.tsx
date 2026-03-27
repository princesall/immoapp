import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, TextInput, Modal } from 'react-native';
import { CheckCircle, Clock, XCircle, Plus, Trash2, X, Search } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import AgencyCard from '@/components/AgencyCard';
import { Agency } from '@/types';

type FilterType = 'all' | 'pending' | 'approved' | 'rejected';

const filters: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'pending', label: 'En attente' },
  { key: 'approved', label: 'Approuvees' },
  { key: 'rejected', label: 'Rejetees' },
];

export default function AgenciesScreen() {
  const { agencies, approveAgency, rejectAgency, deleteAgency, addAgency } = useData();
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newDesc, setNewDesc] = useState('');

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

  const handleApprove = useCallback((id: string) => {
    Alert.alert('Approuver', 'Voulez-vous approuver cette agence ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Approuver', onPress: () => approveAgency(id) },
    ]);
  }, [approveAgency]);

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

  const handleAddAgency = useCallback(() => {
    if (!newName.trim() || !newEmail.trim()) {
      Alert.alert('Erreur', 'Le nom et l\'email sont obligatoires.');
      return;
    }
    const agency: Agency = {
      id: `agency-${Date.now()}`,
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim() || '+225 00 00 00 00',
      address: newAddress.trim() || 'Abidjan',
      description: newDesc.trim() || 'Nouvelle agence immobiliere',
      status: 'approved',
      createdAt: new Date().toISOString().split('T')[0],
      propertyCount: 0,
    };
    addAgency(agency);
    setShowAddModal(false);
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setNewAddress('');
    setNewDesc('');
    Alert.alert('Succes', 'Agence ajoutee avec succes !');
  }, [newName, newEmail, newPhone, newAddress, newDesc, addAgency]);

  const renderAgency = useCallback(({ item }: { item: Agency }) => (
    <View>
      <AgencyCard
        agency={item}
        onApprove={handleApprove}
        onReject={handleReject}
      />
      <TouchableOpacity
        style={styles.deleteRow}
        onPress={() => handleDelete(item.id, item.name)}
      >
        <Trash2 size={14} color={Colors.error} />
        <Text style={styles.deleteText}>Supprimer cette agence</Text>
      </TouchableOpacity>
    </View>
  ), [handleApprove, handleReject, handleDelete]);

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
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
          <Plus size={18} color={Colors.white} />
        </TouchableOpacity>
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
            <Text style={styles.emptyText}>Aucune agence trouvee</Text>
          </View>
        }
      />

      <Modal visible={showAddModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ajouter une agence</Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <X size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Nom *</Text>
            <TextInput
              style={styles.modalInput}
              value={newName}
              onChangeText={setNewName}
              placeholder="Nom de l'agence"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.inputLabel}>Email *</Text>
            <TextInput
              style={styles.modalInput}
              value={newEmail}
              onChangeText={setNewEmail}
              placeholder="email@agence.com"
              placeholderTextColor={Colors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Text style={styles.inputLabel}>Telephone</Text>
            <TextInput
              style={styles.modalInput}
              value={newPhone}
              onChangeText={setNewPhone}
              placeholder="+225 07 00 00 00"
              placeholderTextColor={Colors.textLight}
              keyboardType="phone-pad"
            />

            <Text style={styles.inputLabel}>Adresse</Text>
            <TextInput
              style={styles.modalInput}
              value={newAddress}
              onChangeText={setNewAddress}
              placeholder="Cocody, Abidjan"
              placeholderTextColor={Colors.textLight}
            />

            <Text style={styles.inputLabel}>Description</Text>
            <TextInput
              style={[styles.modalInput, styles.textArea]}
              value={newDesc}
              onChangeText={setNewDesc}
              placeholder="Description de l'agence..."
              placeholderTextColor={Colors.textLight}
              multiline
            />

            <TouchableOpacity style={styles.submitBtn} onPress={handleAddAgency}>
              <Text style={styles.submitBtnText}>Ajouter l'agence</Text>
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
  addBtn: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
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
  deleteRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: -6,
    marginBottom: 16,
    paddingVertical: 8,
  },
  deleteText: {
    fontSize: 12,
    color: Colors.error,
    fontWeight: '500' as const,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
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
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 6,
    marginTop: 10,
  },
  modalInput: {
    backgroundColor: Colors.inputBg,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  submitBtn: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  submitBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
});
