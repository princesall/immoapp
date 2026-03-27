import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Colors from '@/constants/colors';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  color?: string;
  bgColor?: string;
}

const StatCard = React.memo(({ title, value, icon, color = Colors.primary, bgColor = Colors.background }: StatCardProps) => (
  <View style={[styles.card, { borderLeftColor: color }]}>
    <View style={[styles.iconWrap, { backgroundColor: bgColor }]}>
      {icon}
    </View>
    <View style={styles.textWrap}>
      <Text style={[styles.value, { color }]}>{value}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  </View>
));

StatCard.displayName = 'StatCard';

export default StatCard;

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderLeftWidth: 4,
    flex: 1,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  value: {
    fontSize: 22,
    fontWeight: '800' as const,
  },
  title: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500' as const,
    marginTop: 2,
  },
});
