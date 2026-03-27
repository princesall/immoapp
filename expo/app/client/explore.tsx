import React, { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, Animated, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import PropertyCard from '@/components/PropertyCard';
import { Property, PropertyType, ListingType } from '@/types';

const propertyTypes: { key: PropertyType | 'all'; label: string }[] = [
  { key: 'all', label: 'Tous' },
  { key: 'apartment', label: 'Appartement' },
  { key: 'house', label: 'Maison' },
  { key: 'villa', label: 'Villa' },
  { key: 'land', label: 'Terrain' },
  { key: 'commercial', label: 'Commercial' },
];

const listingTypes: { key: ListingType | 'all'; label: string }[] = [
  { key: 'all', label: 'Tout' },
  { key: 'rent', label: 'Location' },
  { key: 'sale', label: 'Vente' },
];

const cities = ['Toutes', 'Abidjan', 'Bingerville'];

export default function ExploreScreen() {
  const { properties, toggleFavorite, isFavorite } = useData();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<PropertyType | 'all'>('all');
  const [listingFilter, setListingFilter] = useState<ListingType | 'all'>('all');
  const [cityFilter, setCityFilter] = useState('Toutes');
  const [showFilters, setShowFilters] = useState(false);
  const filterAnim = useRef(new Animated.Value(0)).current;

  const availableProperties = useMemo(() =>
    properties.filter(p => p.status === 'available'),
    [properties]
  );

  const filteredProperties = useMemo(() => {
    return availableProperties.filter(p => {
      if (search && !p.title.toLowerCase().includes(search.toLowerCase()) &&
          !p.address.toLowerCase().includes(search.toLowerCase()) &&
          !p.city.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== 'all' && p.type !== typeFilter) return false;
      if (listingFilter !== 'all' && p.listingType !== listingFilter) return false;
      if (cityFilter !== 'Toutes' && p.city !== cityFilter) return false;
      return true;
    });
  }, [availableProperties, search, typeFilter, listingFilter, cityFilter]);

  const toggleFilters = useCallback(() => {
    const toValue = showFilters ? 0 : 1;
    setShowFilters(!showFilters);
    Animated.spring(filterAnim, {
      toValue,
      useNativeDriver: false,
      tension: 80,
      friction: 12,
    }).start();
  }, [showFilters, filterAnim]);

  const filterHeight = filterAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 160],
  });

  const handlePropertyPress = useCallback((property: Property) => {
    router.push(`/property/${property.id}` as any);
  }, [router]);

  const handleFavorite = useCallback((propertyId: string) => {
    toggleFavorite(propertyId);
  }, [toggleFavorite]);

  return (
    <View style={styles.container}>
      <View style={styles.searchSection}>
        <View style={styles.searchBar}>
          <Search size={18} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Rechercher un bien, ville..."
            placeholderTextColor={Colors.textLight}
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch('')}>
              <X size={18} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={[styles.filterBtn, showFilters && styles.filterBtnActive]}
          onPress={toggleFilters}
        >
          <SlidersHorizontal size={18} color={showFilters ? Colors.white : Colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.typeScroll} contentContainerStyle={styles.typeScrollContent}>
        {listingTypes.map(lt => (
          <TouchableOpacity
            key={lt.key}
            style={[styles.listingChip, listingFilter === lt.key && styles.listingChipActive]}
            onPress={() => setListingFilter(lt.key)}
          >
            <Text style={[styles.listingChipText, listingFilter === lt.key && styles.listingChipTextActive]}>
              {lt.label}
            </Text>
          </TouchableOpacity>
        ))}
        <View style={styles.chipDivider} />
        {propertyTypes.map(pt => (
          <TouchableOpacity
            key={pt.key}
            style={[styles.typeChip, typeFilter === pt.key && styles.typeChipActive]}
            onPress={() => setTypeFilter(pt.key)}
          >
            <Text style={[styles.typeChipText, typeFilter === pt.key && styles.typeChipTextActive]}>
              {pt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Animated.View style={[styles.filterPanel, { maxHeight: filterHeight, overflow: 'hidden' }]}>
        <Text style={styles.filterLabel}>Ville</Text>
        <View style={styles.cityRow}>
          {cities.map(city => (
            <TouchableOpacity
              key={city}
              style={[styles.cityChip, cityFilter === city && styles.cityChipActive]}
              onPress={() => setCityFilter(city)}
            >
              <MapPin size={12} color={cityFilter === city ? Colors.white : Colors.textSecondary} />
              <Text style={[styles.cityChipText, cityFilter === city && styles.cityChipTextActive]}>
                {city}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>

      <View style={styles.resultHeader}>
        <Text style={styles.resultCount}>{filteredProperties.length} bien{filteredProperties.length !== 1 ? 's' : ''} trouvé{filteredProperties.length !== 1 ? 's' : ''}</Text>
      </View>

      <FlatList
        data={filteredProperties}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <PropertyCard
            property={item}
            onPress={handlePropertyPress}
            onFavorite={handleFavorite}
            isFavorite={isFavorite(item.id)}
          />
        )}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Search size={48} color={Colors.textLight} />
            <Text style={styles.emptyTitle}>Aucun résultat</Text>
            <Text style={styles.emptyText}>Essayez de modifier vos filtres</Text>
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
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 48,
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
  },
  filterBtn: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: Colors.card,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  filterBtnActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  typeScroll: {
    maxHeight: 50,
    marginTop: 10,
  },
  typeScrollContent: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  listingChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.primary + '10',
    borderWidth: 1,
    borderColor: Colors.primary + '20',
  },
  listingChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  listingChipText: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  listingChipTextActive: {
    color: Colors.white,
  },
  chipDivider: {
    width: 1,
    height: 24,
    backgroundColor: Colors.border,
    marginHorizontal: 4,
  },
  typeChip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  typeChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  typeChipText: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  typeChipTextActive: {
    color: Colors.white,
  },
  filterPanel: {
    paddingHorizontal: 16,
  },
  filterLabel: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.text,
    marginTop: 12,
    marginBottom: 8,
  },
  cityRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  cityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cityChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  cityChipText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  cityChipTextActive: {
    color: Colors.white,
  },
  resultHeader: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  resultCount: {
    fontSize: 13,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 60,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
});
