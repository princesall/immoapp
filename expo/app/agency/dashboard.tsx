import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Home, CheckCircle, Key, ShoppingBag, Plus } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import StatCard from '@/components/StatCard';
import PropertyCard from '@/components/PropertyCard';
import { Property } from '@/types';

export default function AgencyDashboard() {
  const { user } = useAuth();
  const { properties } = useData();
  const router = useRouter();

  const myProperties = useMemo(() =>
    properties.filter(p => p.agencyId === user?.id),
    [properties, user?.id]
  );

  const stats = useMemo(() => ({
    total: myProperties.length,
    available: myProperties.filter(p => p.status === 'available').length,
    rented: myProperties.filter(p => p.status === 'rented').length,
    sold: myProperties.filter(p => p.status === 'sold').length,
  }), [myProperties]);

  const recentProperties = useMemo(() =>
    myProperties.filter(p => p.status === 'available').slice(0, 3),
    [myProperties]
  );

  const handlePropertyPress = (property: Property) => {
    router.push(`/property/${property.id}`);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.welcomeBanner}>
        <View style={styles.welcomeLeft}>
          <Text style={styles.welcomeTitle}>Bonjour 👋</Text>
          <Text style={styles.welcomeName}>{user?.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/add-property')}
          testID="add-property-btn"
        >
          <Plus size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      <View style={styles.statsGrid}>
        <StatCard
          title="Total biens"
          value={stats.total}
          icon={<Home size={20} color={Colors.accent} />}
          color={Colors.accent}
          bgColor={Colors.accent + '12'}
        />
        <StatCard
          title="Disponibles"
          value={stats.available}
          icon={<CheckCircle size={20} color={Colors.success} />}
          color={Colors.success}
          bgColor={Colors.successLight}
        />
      </View>
      <View style={styles.statsGrid}>
        <StatCard
          title="Loués"
          value={stats.rented}
          icon={<Key size={20} color="#3B82F6" />}
          color="#3B82F6"
          bgColor="#3B82F612"
        />
        <StatCard
          title="Vendus"
          value={stats.sold}
          icon={<ShoppingBag size={20} color={Colors.error} />}
          color={Colors.error}
          bgColor={Colors.errorLight}
        />
      </View>

      {recentProperties.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>Biens récents</Text>
          {recentProperties.map(property => (
            <PropertyCard
              key={property.id}
              property={property}
              onPress={handlePropertyPress}
            />
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  welcomeBanner: {
    backgroundColor: Colors.accent,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeLeft: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.7)',
  },
  welcomeName: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.white,
    marginTop: 2,
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
    marginTop: 12,
  },
});
