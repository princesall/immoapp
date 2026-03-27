import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal, TextInput, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Trash2, RotateCcw, Edit3, X, Eye } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { Property, PropertyStatus } from '@/types';

type FilterType = 'all' | 'available' | 'rented' | 'sold';

const filters: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'available', label: 'Disponibles' },
  { key: 'rented', label: 'Loues' },
  { key: 'sold', label: 'Vendus' },
];

export default function AgencyProperties() {
  const { user } = useAuth();
  const { properties, updatePropertyStatus, deleteProperty, updateProperty } = useData();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCity, setEditCity] = useState('');

  const myProperties = useMemo(() => {
    const mine = properties.filter(p => p.agencyId === user?.id);
    if (filter === 'all') return mine;
    return mine.filter(p => p.status === filter);
  }, [properties, user?.id, filter]);

  const handleStatusChange = useCallback((property: Property) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const options: { text: string; status: PropertyStatus }[] = [];
    if (property.status !== 'available') options.push({ text: 'Disponible', status: 'available' });
    if (property.status !== 'rented' && property.listingType === 'rent') options.push({ text: 'Loue', status: 'rented' });
    if (property.status !== 'sold' && property.listingType === 'sale') options.push({ text: 'Vendu', status: 'sold' });

    Alert.alert('Changer le statut', `Bien: ${property.title}`, [
      ...options.map(opt => ({
        text: opt.text,
        onPress: () => updatePropertyStatus(property.id, opt.status),
      })),
      { text: 'Annuler', style: 'cancel' as const },
    ]);
  }, [updatePropertyStatus]);

  const handleDelete = useCallback((id: string, title: string) => {
    Alert.alert('Supprimer', `Supprimer "${title}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteProperty(id) },
    ]);
  }, [deleteProperty]);

  const openEdit = useCallback((property: Property) => {
    setEditingProperty(property);
    setEditTitle(property.title);
    setEditPrice(String(property.price));
    setEditDesc(property.description);
    setEditAddress(property.address);
    setEditCity(property.city);
  }, []);

  const handleSaveEdit = useCallback(() => {
    if (!editingProperty) return;
    if (!editTitle.trim() || !editPrice.trim()) {
      Alert.alert('Erreur', 'Le titre et le prix sont obligatoires.');
      return;
    }
    updateProperty(editingProperty.id, {
      title: editTitle.trim(),
      price: parseInt(editPrice.replace(/\D/g, ''), 10) || 0,
      description: editDesc.trim(),
      address: editAddress.trim(),
      city: editCity.trim(),
    });
    setEditingProperty(null);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('Succes', 'Bien modifie avec succes !');
  }, [editingProperty, editTitle, editPrice, editDesc, editAddress, editCity, updateProperty]);

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'available': return { bg: Colors.successLight, color: Colors.success };
      case 'rented': return { bg: '#DBEAFE', color: '#3B82F6' };
      case 'sold': return { bg: Colors.errorLight, color: Colors.error };
      default: return { bg: Colors.inputBg, color: Colors.textSecondary };
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'available': return 'Disponible';
      case 'rented': return 'Loue';
      case 'sold': return 'Vendu';
      default: return status;
    }
  };

  const formatPrice = (price: number, listingType: string) => {
    const suffix = listingType === 'rent' ? '/mois' : '';
    if (price >= 1000000) return `${(price / 1000000).toFixed(price % 1000000 === 0 ? 0 : 1)}M FCFA${suffix}`;
    if (price >= 1000) return `${(price / 1000).toFixed(0)}K FCFA${suffix}`;
    return `${price} FCFA${suffix}`;
  };

  const renderProperty = useCallback(({ item }: { item: Property }) => {
    const statusStyle = getStatusStyle(item.status);
    return (
      <View style={styles.propertyItem}>
        <TouchableOpacity
          style={styles.propertyContent}
          onPress={() => router.push(`/property/${item.id}` as any)}
          activeOpacity={0.9}
        >
          <View style={styles.propertyHeader}>
            <View style={styles.propertyTitleRow}>
              <Text style={styles.propertyTitle} numberOfLines={1}>{item.title}</Text>
              <View style={[styles.statusPill, { backgroundColor: statusStyle.bg }]}>
                <Text style={[styles.statusPillText, { color: statusStyle.color }]}>
                  {getStatusLabel(item.status)}
                </Text>
              </View>
            </View>
            <Text style={styles.propertyAddress}>{item.address}, {item.city}</Text>
            <Text style={styles.propertyPrice}>{formatPrice(item.price, item.listingType)}</Text>
          </View>
        </TouchableOpacity>
        <View style={styles.propertyActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push(`/property/${item.id}` as any)}>
            <Eye size={15} color={Colors.primary} />
            <Text style={styles.actionBtnText}>Voir</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => openEdit(item)}>
            <Edit3 size={15} color={Colors.accent} />
            <Text style={[styles.actionBtnText, { color: Colors.accent }]}>Modifier</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleStatusChange(item)}>
            <RotateCcw size={15} color={Colors.primary} />
            <Text style={styles.actionBtnText}>Statut</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDelete(item.id, item.title)}>
            <Trash2 size={15} color={Colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  }, [router, handleStatusChange, handleDelete, openEdit]);

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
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
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => router.push('/add-property' as any)}
        >
          <Plus size={18} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={myProperties}
        keyExtractor={item => item.id}
        renderItem={renderProperty}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucun bien trouve</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push('/add-property' as any)}
            >
              <Plus size={16} color={Colors.white} />
              <Text style={styles.emptyBtnText}>Ajouter un bien</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <Modal visible={!!editingProperty} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Modifier le bien</Text>
              <TouchableOpacity onPress={() => setEditingProperty(null)}>
                <X size={22} color={Colors.text} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Titre *</Text>
              <TextInput
                style={styles.modalInput}
                value={editTitle}
                onChangeText={setEditTitle}
                placeholder="Titre du bien"
                placeholderTextColor={Colors.textLight}
              />

              <Text style={styles.inputLabel}>Prix (FCFA) *</Text>
              <TextInput
                style={styles.modalInput}
                value={editPrice}
                onChangeText={setEditPrice}
                placeholder="Prix"
                placeholderTextColor={Colors.textLight}
                keyboardType="numeric"
              />

              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={[styles.modalInput, styles.textArea]}
                value={editDesc}
                onChangeText={setEditDesc}
                placeholder="Description"
                placeholderTextColor={Colors.textLight}
                multiline
              />

              <Text style={styles.inputLabel}>Adresse</Text>
              <TextInput
                style={styles.modalInput}
                value={editAddress}
                onChangeText={setEditAddress}
                placeholder="Adresse"
                placeholderTextColor={Colors.textLight}
              />

              <Text style={styles.inputLabel}>Ville</Text>
              <TextInput
                style={styles.modalInput}
                value={editCity}
                onChangeText={setEditCity}
                placeholder="Ville"
                placeholderTextColor={Colors.textLight}
              />

              <TouchableOpacity style={styles.saveBtn} onPress={handleSaveEdit}>
                <Text style={styles.saveBtnText}>Sauvegarder</Text>
              </TouchableOpacity>
              <View style={{ height: 40 }} />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  filterRow: {
    flexDirection: 'row',
    gap: 6,
    flex: 1,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  filterText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  filterTextActive: {
    color: Colors.white,
  },
  addButton: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  list: {
    padding: 16,
    paddingTop: 4,
  },
  propertyItem: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    overflow: 'hidden',
  },
  propertyContent: {
    padding: 16,
  },
  propertyHeader: {
  },
  propertyTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  propertyTitle: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text,
    flex: 1,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusPillText: {
    fontSize: 11,
    fontWeight: '600' as const,
  },
  propertyAddress: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  propertyPrice: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: Colors.accent,
    marginTop: 6,
  },
  propertyActions: {
    flexDirection: 'row',
    gap: 0,
    paddingHorizontal: 8,
    paddingBottom: 10,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    marginHorizontal: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    paddingVertical: 8,
    borderRadius: 8,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  deleteBtn: {
    flex: 0,
    paddingHorizontal: 12,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 16,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.white,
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
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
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
  saveBtn: {
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  saveBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
});
