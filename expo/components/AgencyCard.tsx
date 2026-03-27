import React, { useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Image } from 'expo-image';
import { CheckCircle, XCircle, Clock, Building2 } from 'lucide-react-native';
import Colors from '@/constants/colors';
import { Agency } from '@/types';

interface AgencyCardProps {
  agency: Agency;
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
}

function getStatusInfo(status: string) {
  switch (status) {
    case 'approved': return { label: 'Approuvée', color: Colors.statusApproved, icon: CheckCircle };
    case 'rejected': return { label: 'Rejetée', color: Colors.statusRejected, icon: XCircle };
    default: return { label: 'En attente', color: Colors.statusPending, icon: Clock };
  }
}

const AgencyCard = React.memo(({ agency, onApprove, onReject }: AgencyCardProps) => {
  const statusInfo = getStatusInfo(agency.status);
  const StatusIcon = statusInfo.icon;

  const handleApprove = useCallback(() => onApprove?.(agency.id), [agency.id, onApprove]);
  const handleReject = useCallback(() => onReject?.(agency.id), [agency.id, onReject]);

  return (
    <View style={styles.card} testID={`agency-card-${agency.id}`}>
      <View style={styles.header}>
        <Image
          source={{ uri: agency.logo }}
          style={styles.logo}
          contentFit="cover"
        />
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{agency.name}</Text>
          <Text style={styles.email}>{agency.email}</Text>
          <View style={[styles.statusRow]}>
            <StatusIcon size={14} color={statusInfo.color} />
            <Text style={[styles.statusText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
          </View>
        </View>
      </View>
      <Text style={styles.description} numberOfLines={2}>{agency.description}</Text>
      <View style={styles.infoRow}>
        <Building2 size={14} color={Colors.textSecondary} />
        <Text style={styles.infoText}>{agency.address}</Text>
        <Text style={styles.propCount}>{agency.propertyCount} biens</Text>
      </View>
      {agency.status === 'pending' && onApprove && onReject && (
        <View style={styles.actions}>
          <TouchableOpacity style={[styles.actionBtn, styles.approveBtn]} onPress={handleApprove}>
            <CheckCircle size={16} color={Colors.white} />
            <Text style={styles.actionText}>Approuver</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionBtn, styles.rejectBtn]} onPress={handleReject}>
            <XCircle size={16} color={Colors.white} />
            <Text style={styles.actionText}>Rejeter</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
});

AgencyCard.displayName = 'AgencyCard';

export default AgencyCard;

const styles = StyleSheet.create({
  card: {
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
  header: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 10,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 12,
    backgroundColor: Colors.inputBg,
  },
  headerInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '700' as const,
    color: Colors.text,
  },
  email: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600' as const,
  },
  description: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 18,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  infoText: {
    fontSize: 12,
    color: Colors.textSecondary,
    flex: 1,
  },
  propCount: {
    fontSize: 12,
    color: Colors.accent,
    fontWeight: '600' as const,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  approveBtn: {
    backgroundColor: Colors.success,
  },
  rejectBtn: {
    backgroundColor: Colors.error,
  },
  actionText: {
    color: Colors.white,
    fontSize: 13,
    fontWeight: '600' as const,
  },
});
