import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import { Image } from 'expo-image';
import { Heart, MapPin, BedDouble, Bath, Maximize } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Property } from '@/types';

const { width } = Dimensions.get('window');
const CARD_WIDTH = width - 32;

interface PropertyCardProps {
  property: Property;
  onPress: (property: Property) => void;
  onFavorite?: (propertyId: string) => void;
  isFavorite?: boolean;
  compact?: boolean;
}

function formatPrice(price: number, listingType: string): string {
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

const PropertyCard = React.memo(({ property, onPress, onFavorite, isFavorite, compact }: PropertyCardProps) => {
  const handlePress = useCallback(() => onPress(property), [property, onPress]);
  const handleFavorite = useCallback(() => onFavorite?.(property.id), [property.id, onFavorite]);

  return (
    <TouchableOpacity
      style={[styles.card, compact && styles.cardCompact]}
      onPress={handlePress}
      activeOpacity={0.9}
      testID={`property-card-${property.id}`}
    >
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: property.images[0] }}
          style={[styles.image, compact && styles.imageCompact]}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.imageOverlay}>
          <View style={[styles.statusBadge, { backgroundColor: getStatusColor(property.status) }]}>
            <Text style={styles.statusText}>{getStatusLabel(property.status)}</Text>
          </View>
          <View style={[styles.typeBadge, { backgroundColor: property.listingType === 'rent' ? Colors.primaryLight : Colors.accent }]}>
            <Text style={styles.typeText}>{property.listingType === 'rent' ? 'Location' : 'Vente'}</Text>
          </View>
        </View>
        {onFavorite && (
          <TouchableOpacity style={styles.favoriteBtn} onPress={handleFavorite} testID={`favorite-${property.id}`}>
            <Heart
              size={20}
              color={isFavorite ? '#EF4444' : Colors.white}
              fill={isFavorite ? '#EF4444' : 'transparent'}
            />
          </TouchableOpacity>
        )}
      </View>
      <View style={styles.content}>
        <Text style={styles.price}>
          {formatPrice(property.price, property.listingType)}
          {property.listingType === 'rent' ? <Text style={styles.perMonth}>/mois</Text> : null}
        </Text>
        <Text style={styles.title} numberOfLines={1}>{property.title}</Text>
        <View style={styles.locationRow}>
          <MapPin size={14} color={Colors.textSecondary} />
          <Text style={styles.location} numberOfLines={1}>{property.address}, {property.city}</Text>
        </View>
        {!compact && property.rooms > 0 && (
          <View style={styles.featuresRow}>
            <View style={styles.feature}>
              <BedDouble size={14} color={Colors.accent} />
              <Text style={styles.featureText}>{property.rooms} pièces</Text>
            </View>
            <View style={styles.feature}>
              <Bath size={14} color={Colors.accent} />
              <Text style={styles.featureText}>{property.bathrooms} SDB</Text>
            </View>
            <View style={styles.feature}>
              <Maximize size={14} color={Colors.accent} />
              <Text style={styles.featureText}>{property.area} m²</Text>
            </View>
          </View>
        )}
        <View style={styles.agencyRow}>
          <Text style={styles.agencyName}>{property.agencyName}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

PropertyCard.displayName = 'PropertyCard';

export default PropertyCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 4,
    width: CARD_WIDTH,
  },
  cardCompact: {
    width: CARD_WIDTH * 0.7,
    marginRight: 12,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 200,
  },
  imageCompact: {
    height: 140,
  },
  imageOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    gap: 6,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  statusText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '600' as const,
  },
  typeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
  },
  typeText: {
    color: Colors.white,
    fontSize: 11,
    fontWeight: '600' as const,
  },
  favoriteBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 14,
  },
  price: {
    fontSize: 20,
    fontWeight: '800' as const,
    color: Colors.primary,
    marginBottom: 4,
  },
  perMonth: {
    fontSize: 13,
    fontWeight: '400' as const,
    color: Colors.textSecondary,
  },
  title: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
    marginBottom: 6,
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 10,
  },
  location: {
    fontSize: 13,
    color: Colors.textSecondary,
    flex: 1,
  },
  featuresRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featureText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
  },
  agencyRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  agencyName: {
    fontSize: 12,
    color: Colors.accent,
    fontWeight: '600' as const,
  },
});
