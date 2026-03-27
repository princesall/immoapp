import React, { useMemo, useRef, useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions, Animated, FlatList } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Image } from 'expo-image';
import { MapPin, BedDouble, Bath, Maximize, Heart, MessageSquare, ChevronLeft, Share2, Building2 } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';

const { width } = Dimensions.get('window');

function formatPrice(price: number): string {
  if (price >= 1000000) {
    return `${(price / 1000000).toFixed(price % 1000000 === 0 ? 0 : 1)}M FCFA`;
  }
  if (price >= 1000) {
    return `${(price / 1000).toFixed(0)}K FCFA`;
  }
  return `${price} FCFA`;
}

function getStatusColor(status: string): string {
  switch (status) {
    case 'available': return Colors.statusAvailable;
    case 'rented': return Colors.statusRented;
    case 'sold': return Colors.statusSold;
    default: return Colors.textSecondary;
  }
}

function getStatusLabel(status: string): string {
  switch (status) {
    case 'available': return 'Disponible';
    case 'rented': return 'Loué';
    case 'sold': return 'Vendu';
    default: return status;
  }
}

export default function PropertyDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const { properties, toggleFavorite, isFavorite, conversations } = useData();
  const router = useRouter();
  const [activeImage, setActiveImage] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;

  const property = useMemo(() => properties.find(p => p.id === id), [properties, id]);

  const handleContact = useCallback(() => {
    if (!property || !user) return;
    const existingConv = conversations.find(c =>
      c.participantIds.includes(user.id) && c.participantIds.includes(property.agencyId)
    );
    if (existingConv) {
      router.push(`/chat/${existingConv.id}`);
    } else {
      router.push(`/chat/new?agencyId=${property.agencyId}&agencyName=${encodeURIComponent(property.agencyName)}&propertyId=${property.id}&propertyTitle=${encodeURIComponent(property.title)}`);
    }
  }, [property, user, conversations, router]);

  const handleFavorite = useCallback(() => {
    if (property) toggleFavorite(property.id);
  }, [property, toggleFavorite]);

  if (!property) {
    return (
      <View style={styles.notFound}>
        <Text style={styles.notFoundText}>Bien non trouvé</Text>
      </View>
    );
  }

  const fav = isFavorite(property.id);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.imageSection}>
          <FlatList
            data={property.images}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { x: scrollX } } }],
              { useNativeDriver: false }
            )}
            onMomentumScrollEnd={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);
              setActiveImage(index);
            }}
            keyExtractor={(_, i) => String(i)}
            renderItem={({ item }) => (
              <Image source={{ uri: item }} style={styles.propertyImage} contentFit="cover" />
            )}
          />
          <View style={styles.imageOverlay}>
            <TouchableOpacity style={styles.backBtn} onPress={() => router.back()}>
              <ChevronLeft size={22} color={Colors.white} />
            </TouchableOpacity>
            <View style={styles.imageActions}>
              {user?.role === 'client' && (
                <TouchableOpacity style={styles.imageActionBtn} onPress={handleFavorite}>
                  <Heart size={20} color={fav ? '#EF4444' : Colors.white} fill={fav ? '#EF4444' : 'transparent'} />
                </TouchableOpacity>
              )}
            </View>
          </View>
          {property.images.length > 1 && (
            <View style={styles.pagination}>
              {property.images.map((_, i) => (
                <View key={i} style={[styles.dot, activeImage === i && styles.dotActive]} />
              ))}
            </View>
          )}
        </View>

        <View style={styles.content}>
          <View style={styles.priceRow}>
            <Text style={styles.price}>
              {formatPrice(property.price)}
              {property.listingType === 'rent' ? <Text style={styles.perMonth}>/mois</Text> : null}
            </Text>
            <View style={[styles.statusBadge, { backgroundColor: getStatusColor(property.status) }]}>
              <Text style={styles.statusText}>{getStatusLabel(property.status)}</Text>
            </View>
          </View>

          <Text style={styles.title}>{property.title}</Text>

          <View style={styles.locationRow}>
            <MapPin size={16} color={Colors.accent} />
            <Text style={styles.locationText}>{property.address}, {property.city}</Text>
          </View>

          <View style={styles.typeBadge}>
            <Text style={styles.typeText}>
              {property.listingType === 'rent' ? 'Location' : 'Vente'} • {property.type === 'apartment' ? 'Appartement' : property.type === 'house' ? 'Maison' : property.type === 'villa' ? 'Villa' : property.type === 'land' ? 'Terrain' : 'Commercial'}
            </Text>
          </View>

          {property.rooms > 0 && (
            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <View style={styles.statIcon}>
                  <BedDouble size={18} color={Colors.accent} />
                </View>
                <Text style={styles.statValue}>{property.rooms}</Text>
                <Text style={styles.statLabel}>Pièces</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={styles.statIcon}>
                  <Bath size={18} color={Colors.accent} />
                </View>
                <Text style={styles.statValue}>{property.bathrooms}</Text>
                <Text style={styles.statLabel}>SDB</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statItem}>
                <View style={styles.statIcon}>
                  <Maximize size={18} color={Colors.accent} />
                </View>
                <Text style={styles.statValue}>{property.area}</Text>
                <Text style={styles.statLabel}>m²</Text>
              </View>
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{property.description}</Text>
          </View>

          {property.features.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Caractéristiques</Text>
              <View style={styles.featuresGrid}>
                {property.features.map((feature, i) => (
                  <View key={i} style={styles.featureChip}>
                    <Text style={styles.featureText}>{feature}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={styles.agencySection}>
            <View style={styles.agencyIcon}>
              <Building2 size={20} color={Colors.accent} />
            </View>
            <View style={styles.agencyInfo}>
              <Text style={styles.agencyLabel}>Publié par</Text>
              <Text style={styles.agencyNameText}>{property.agencyName}</Text>
            </View>
          </View>

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>

      {user?.role === 'client' && property.status === 'available' && (
        <View style={styles.bottomBar}>
          <TouchableOpacity style={styles.contactBtn} onPress={handleContact} testID="contact-agency-btn">
            <MessageSquare size={18} color={Colors.white} />
            <Text style={styles.contactBtnText}>Contacter l'agence</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.white,
  },
  scrollView: {
    flex: 1,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notFoundText: {
    fontSize: 16,
    color: Colors.textSecondary,
  },
  imageSection: {
    position: 'relative',
  },
  propertyImage: {
    width: width,
    height: 320,
  },
  imageOverlay: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  imageActions: {
    flexDirection: 'row',
    gap: 8,
  },
  imageActionBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pagination: {
    position: 'absolute',
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    backgroundColor: Colors.white,
    width: 20,
  },
  content: {
    padding: 20,
    marginTop: -20,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    backgroundColor: Colors.white,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  price: {
    fontSize: 26,
    fontWeight: '800' as const,
    color: Colors.primary,
  },
  perMonth: {
    fontSize: 14,
    fontWeight: '400' as const,
    color: Colors.textSecondary,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  statusText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: '600' as const,
  },
  title: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  locationText: {
    fontSize: 14,
    color: Colors.textSecondary,
  },
  typeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.accent + '15',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 20,
  },
  typeText: {
    fontSize: 12,
    color: Colors.accent,
    fontWeight: '600' as const,
  },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: Colors.background,
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: Colors.accent + '15',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  statValue: {
    fontSize: 18,
    fontWeight: '800' as const,
    color: Colors.text,
  },
  statLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  statDivider: {
    width: 1,
    backgroundColor: Colors.border,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 10,
  },
  description: {
    fontSize: 14,
    lineHeight: 22,
    color: Colors.textSecondary,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  featureChip: {
    backgroundColor: Colors.background,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  featureText: {
    fontSize: 13,
    color: Colors.text,
    fontWeight: '500' as const,
  },
  agencySection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 16,
    backgroundColor: Colors.background,
    borderRadius: 14,
  },
  agencyIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: Colors.accent + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  agencyInfo: {
    flex: 1,
  },
  agencyLabel: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  agencyNameText: {
    fontSize: 15,
    fontWeight: '700' as const,
    color: Colors.text,
    marginTop: 2,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
    paddingBottom: 32,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  contactBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
  },
  contactBtnText: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.white,
  },
});
