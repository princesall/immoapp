import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Building2, Home, CheckCircle, Clock, TrendingUp, ShoppingBag } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { useData } from '@/context/DataContext';
import StatCard from '@/components/StatCard';

export default function AdminDashboard() {
  const { stats, agencies } = useData();

  const recentAgencies = agencies.filter(a => a.status === 'pending').slice(0, 3);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.welcomeBanner}>
        <Text style={styles.welcomeTitle}>Bienvenue, Admin</Text>
        <Text style={styles.welcomeSubtitle}>Voici un aperçu de la plateforme</Text>
      </View>

      <Text style={styles.sectionTitle}>Statistiques</Text>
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
      <View style={styles.statsGrid}>
        <StatCard
          title="Biens publiés"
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
          title="Loués"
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
          <Text style={styles.sectionTitle}>Demandes en attente</Text>
          {recentAgencies.map(agency => (
            <View key={agency.id} style={styles.pendingCard}>
              <View style={styles.pendingDot} />
              <View style={styles.pendingInfo}>
                <Text style={styles.pendingName}>{agency.name}</Text>
                <Text style={styles.pendingDate}>Inscrite le {agency.createdAt}</Text>
              </View>
            </View>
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
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.text,
    marginBottom: 12,
    marginTop: 8,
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
});
