import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Building2, Home, CheckCircle, Clock, TrendingUp, ShoppingBag, ChevronRight, XCircle } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import StatCard from '@/components/StatCard';

export default function AdminDashboard() {
  const { stats, agencies } = useData();
  const router = useRouter();

  const recentAgencies = agencies.filter(a => a.status === 'pending').slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeTitle}>Bienvenue, Admin</Text>
        <Text style={styles.welcomeSubtitle}>Voici un apercu de la plateforme</Text>
      </View>

      <Text style={styles.sectionTitle}>Agences</Text>
      <View style={styles.statsGrid}>
        <StatCard
          title="Agences totales"
          value={stats.totalAgencies}
          icon={<Building2 size={20} color={Colors.primary} />}
          color={Colors.primary}
          bgColor={Colors.primary + '12'}
        />
        <StatCard
          title="En attente"
          value={stats.pendingAgencies}
          icon={<Clock size={20} color={Colors.warning} />}
          color={Colors.warning}
          bgColor={Colors.warningLight}
        />
      </View>

      <Text style={styles.sectionTitle}>Biens immobiliers</Text>
      <View style={styles.statsGrid}>
        <StatCard
          title="Biens publies"
          value={stats.totalProperties}
          icon={<Home size={20} color={Colors.accent} />}
          color={Colors.accent}
          bgColor={Colors.accent + '12'}
        />
        <StatCard
          title="Disponibles"
          value={stats.availableProperties}
          icon={<CheckCircle size={20} color={Colors.success} />}
          color={Colors.success}
          bgColor={Colors.successLight}
        />
      </View>
      <View style={styles.statsGrid}>
        <StatCard
          title="Loues"
          value={stats.rentedProperties}
          icon={<TrendingUp size={20} color="#3B82F6" />}
          color="#3B82F6"
          bgColor="#3B82F612"
        />
        <StatCard
          title="Vendus"
          value={stats.soldProperties}
          icon={<ShoppingBag size={20} color={Colors.error} />}
          color={Colors.error}
          bgColor={Colors.errorLight}
        />
      </View>

      {recentAgencies.length > 0 && (
        <>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Demandes en attente</Text>
            <TouchableOpacity onPress={() => router.push('/admin/agencies' as any)}>
              <Text style={styles.seeAll}>Voir tout</Text>
            </TouchableOpacity>
          </View>
          {recentAgencies.map(agency => (
            <TouchableOpacity
              key={agency.id}
              style={styles.pendingCard}
              onPress={() => router.push('/admin/agencies' as any)}
              activeOpacity={0.8}
            >
              <View style={styles.pendingDot} />
              <View style={styles.pendingInfo}>
                <Text style={styles.pendingName}>{agency.name}</Text>
                <Text style={styles.pendingDate}>Inscrite le {agency.createdAt}</Text>
                <Text style={styles.pendingEmail}>{agency.email}</Text>
              </View>
              <ChevronRight size={18} color={Colors.textLight} />
            </TouchableOpacity>
          ))}
        </>
      )}

      {recentAgencies.length === 0 && (
        <View style={styles.noRequests}>
          <CheckCircle size={24} color={Colors.success} />
          <Text style={styles.noRequestsText}>Toutes les demandes sont traitees</Text>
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
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 22,
    fontWeight: '800' as const,
    color: Colors.white,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.6)',
    marginTop: 4,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
    marginTop: 8,
  },
  seeAll: {
    fontSize: 13,
    fontWeight: '600' as const,
    color: Colors.primary,
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 12,
  },
  pendingCard: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
    borderLeftWidth: 3,
    borderLeftColor: Colors.warning,
  },
  pendingDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.warning,
  },
  pendingInfo: {
    flex: 1,
  },
  pendingName: {
    fontSize: 15,
    fontWeight: '600' as const,
    color: Colors.text,
  },
  pendingDate: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  pendingEmail: {
    fontSize: 11,
    color: Colors.textLight,
    marginTop: 2,
  },
  noRequests: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.successLight,
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
  },
  noRequestsText: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.success,
  },
});
