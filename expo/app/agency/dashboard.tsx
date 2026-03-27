import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Home, CheckCircle, Key, ShoppingBag, Plus, MessageSquare, TrendingUp } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { useData } from '@/context/DataContext';
import StatCard from '@/components/StatCard';
import PropertyCard from '@/components/PropertyCard';
import { Property } from '@/types';

export default function AgencyDashboard() {
  const { user } = useAuth();
  const { properties, conversations } = useData();
  const router = useRouter();

  const myProperties = useMemo(() =>
    properties.filter(p => p.agencyId === user?.id),
    [properties, user?.id]
  );

  const myConversations = useMemo(() =>
    conversations.filter(c => c.participantIds.includes(user?.id ?? '')),
    [conversations, user?.id]
  );

  const unreadMessages = useMemo(() =>
    myConversations.reduce((sum, c) => sum + c.unreadCount, 0),
    [myConversations]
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
    router.push(`/property/${property.id}` as any);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.welcomeBanner}>
        <View style={styles.welcomeLeft}>
          <Text style={styles.welcomeGreeting}>Bonjour</Text>
          <Text style={styles.welcomeName}>{user?.name}</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => router.push('/add-property' as any)}
          testID="add-property-btn"
        >
          <Plus size={20} color={Colors.white} />
        </TouchableOpacity>
      </View>

      {unreadMessages > 0 && (
        <TouchableOpacity
          style={styles.messageBanner}
          onPress={() => router.push('/agency/messages' as any)}
        >
          <MessageSquare size={18} color={Colors.white} />
          <Text style={styles.messageBannerText}>
            {unreadMessages} nouveau{unreadMessages > 1 ? 'x' : ''} message{unreadMessages > 1 ? 's' : ''}
          </Text>
        </TouchableOpacity>
      )}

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
          title="Loues"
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
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Biens recents</Text>
            <TouchableOpacity onPress={() => router.push('/agency/properties' as any)}>
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          {recentProperties.map(property => (
            <PropertyCard
              key={property.id}
              property={property}
              onPress={handlePropertyPress}
            />
          ))}
        </>
      )}

      {recentProperties.length === 0 && (
        <View style={styles.emptyState}>
          <Home size={40} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Aucun bien publie</Text>
          <Text style={styles.emptyText}>Commencez par ajouter votre premier bien</Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => router.push('/add-property' as any)}
          >
            <Plus size={16} color={Colors.white} />
            <Text style={styles.emptyBtnText}>Ajouter un bien</Text>
          </TouchableOpacity>
        </View>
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
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeLeft: {
    flex: 1,
  },
  welcomeGreeting: {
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
  messageBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  messageBannerText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.white,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.accent,
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 40,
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
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.white,
  },
});
