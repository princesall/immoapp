import React, { useState, useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { CheckCircle, Clock, XCircle } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import AgencyCard from '@/components/AgencyCard';

type FilterType = 'all' | 'pending' | 'approved' | 'rejected';

const filters: { key: FilterType; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'pending', label: 'En attente' },
  { key: 'approved', label: 'Approuvées' },
  { key: 'rejected', label: 'Rejetées' },
];

export default function AgenciesScreen() {
  const { agencies, approveAgency, rejectAgency } = useData();
  const [filter, setFilter] = useState<FilterType>('all');

  const filteredAgencies = useMemo(() => {
    if (filter === 'all') return agencies;
    return agencies.filter(a => a.status === filter);
  }, [agencies, filter]);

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

  return (
    <View style={styles.container}>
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
        renderItem={({ item }) => (
          <AgencyCard
            agency={item}
            onApprove={handleApprove}
            onReject={handleReject}
          />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Aucune agence trouvée</Text>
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
  empty: {
    alignItems: 'center',
    paddingTop: 60,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.textSecondary,
  },
});
