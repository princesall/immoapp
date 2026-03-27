import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Plus, Trash2, Key, ShoppingBag, RotateCcw } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import { Property, PropertyStatus } from '@/types';

type FilterType = 'all' | 'available' | 'rented' | 'sold';

const filters: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'available', label: 'Disponibles' },
  { key: 'rented', label: 'Loués' },
  { key: 'sold', label: 'Vendus' },
];

export default function AgencyProperties() {
  const { user } = useAuth();
  const { properties, updatePropertyStatus, deleteProperty } = useData();
  const router = useRouter();
  const [filter, setFilter] = useState<FilterType>('all');

  const myProperties = useMemo(() => {
    const mine = properties.filter(p => p.agencyId === user?.id);
    if (filter === 'all') return mine;
    return mine.filter(p => p.status === filter);
  }, [properties, user?.id, filter]);

  const handleStatusChange = useCallback((property: Property) => {
    const options: { text: string; status: PropertyStatus }[] = [];
    if (property.status !== 'available') options.push({ text: 'Disponible', status: 'available' });
    if (property.status !== 'rented' && property.listingType === 'rent') options.push({ text: 'Loué', status: 'rented' });
    if (property.status !== 'sold' && property.listingType === 'sale') options.push({ text: 'Vendu', status: 'sold' });

    Alert.alert('Changer le statut', `Bien: ${property.title}`, [
      ...options.map(opt => ({
        text: opt.text,
        onPress: () => updatePropertyStatus(property.id, opt.status),
      })),
      { text: 'Annuler', style: 'cancel' as const },
    ]);
  }, [updatePropertyStatus]);

  const handleDelete = useCallback((id: string) => {
    Alert.alert('Supprimer', 'Voulez-vous supprimer ce bien ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteProperty(id) },
    ]);
  }, [deleteProperty]);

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
      case 'rented': return 'Loué';
      case 'sold': return 'Vendu';
      default: return status;
    }
  };

  const renderProperty = useCallback(({ item }: { item: Property }) => {
    const statusStyle = getStatusStyle(item.status);
    return (
      <TouchableOpacity
        style={styles.propertyItem}
        onPress={() => router.push(`/property/${item.id}`)}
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
          <Text style={styles.propertyPrice}>
            {item.price >= 1000000
              ? `${(item.price / 1000000).toFixed(item.price % 1000000 === 0 ? 0 : 1)}M FCFA`
              : `${(item.price / 1000).toFixed(0)}K FCFA`}
            {item.listingType === 'rent' ? '/mois' : ''}
          </Text>
        </View>
        <View style={styles.propertyActions}>
          <TouchableOpacity style={styles.actionBtn} onPress={() => handleStatusChange(item)}>
            <RotateCcw size={16} color={Colors.primary} />
            <Text style={styles.actionBtnText}>Statut</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={() => handleDelete(item.id)}>
            <Trash2 size={16} color={Colors.error} />
            <Text style={[styles.actionBtnText, { color: Colors.error }]}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }, [router, handleStatusChange, handleDelete]);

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
          onPress={() => router.push('/add-property')}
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
            <Text style={styles.emptyText}>Aucun bien trouvé</Text>
            <TouchableOpacity
              style={styles.emptyBtn}
              onPress={() => router.push('/add-property')}
            >
              <Plus size={16} color={Colors.white} />
              <Text style={styles.emptyBtnText}>Ajouter un bien</Text>
            </TouchableOpacity>
          </View>
        }
      />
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
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  propertyHeader: {
    marginBottom: 12,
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
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: Colors.primary + '10',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  deleteBtn: {
    backgroundColor: Colors.errorLight,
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
});
