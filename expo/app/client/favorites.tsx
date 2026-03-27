import React, { useMemo, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useRouter } from 'expo-router';
import { Heart } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import PropertyCard from '@/components/PropertyCard';
import { Property } from '@/types';

export default function FavoritesScreen() {
  const { properties, favorites, toggleFavorite, isFavorite } = useData();
  const router = useRouter();

  const favoriteProperties = useMemo(() =>
    properties.filter(p => favorites.includes(p.id)),
    [properties, favorites]
  );

  const handlePropertyPress = useCallback((property: Property) => {
    router.push(`/property/${property.id}` as any);
  }, [router]);

  const handleFavorite = useCallback((propertyId: string) => {
    toggleFavorite(propertyId);
  }, [toggleFavorite]);

  return (
    <View style={styles.container}>
      <FlatList
        data={favoriteProperties}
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
            <Heart size={48} color={Colors.textLight} />
            <Text style={styles.emptyTitle}>Aucun favori</Text>
            <Text style={styles.emptyText}>Ajoutez des biens à vos favoris pour les retrouver ici</Text>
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
  list: {
    padding: 16,
    paddingBottom: 20,
  },
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
});
