import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Shield, Building2, User } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Colors from '@/constants/colors';
import { useAuth } from '@/context/AuthContext';
import { UserRole } from '@/types';

const { width } = Dimensions.get('window');

const roles: { role: UserRole; label: string; desc: string; icon: typeof Shield; color: string }[] = [
  { role: 'admin', label: 'Administration', desc: 'Gérer les agences et superviser la plateforme', icon: Shield, color: '#6366F1' },
  { role: 'agency', label: 'Agence', desc: 'Publier et gérer vos biens immobiliers', icon: Building2, color: Colors.accent },
  { role: 'client', label: 'Client', desc: 'Rechercher et louer ou acheter un bien', icon: User, color: '#10B981' },
];

export default function LoginScreen() {
  const { user, login, isLoading } = useAuth();
  const router = useRouter();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnims = useRef(roles.map(() => new Animated.Value(40))).current;

  useEffect(() => {
    if (!isLoading && user) {
      router.replace(`/${user.role}/dashboard` as any);
    }
  }, [user, isLoading]);

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 600,
      useNativeDriver: true,
    }).start();
    slideAnims.forEach((anim, i) => {
      Animated.timing(anim, {
        toValue: 0,
        duration: 500,
        delay: 200 + i * 120,
        useNativeDriver: true,
      }).start();
    });
  }, []);

  const handleLogin = async (role: UserRole) => {
    await login(role);
    if (role === 'client') {
      router.replace('/client/explore' as any);
    } else {
      router.replace(`/${role}/dashboard` as any);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Chargement...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#1A2B4A', '#0F1B30', '#0A1220']}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.patternOverlay}>
        {Array.from({ length: 6 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.patternCircle,
              {
                top: 60 + i * 120,
                left: i % 2 === 0 ? -40 : width - 60,
                opacity: 0.04,
                width: 120 + i * 20,
                height: 120 + i * 20,
              },
            ]}
          />
        ))}
      </View>
      <SafeAreaView style={styles.safeArea}>
        <Animated.View style={[styles.header, { opacity: fadeAnim }]}>
          <View style={styles.logoContainer}>
            <LinearGradient
              colors={[Colors.accent, '#D4A854']}
              style={styles.logoGradient}
            >
              <Building2 size={32} color={Colors.white} />
            </LinearGradient>
          </View>
          <Text style={styles.appName}>ImmoConnect</Text>
          <Text style={styles.tagline}>Votre plateforme immobilière complète</Text>
        </Animated.View>

        <View style={styles.rolesContainer}>
          <Text style={styles.selectLabel}>Connectez-vous en tant que</Text>
          {roles.map((item, index) => {
            const Icon = item.icon;
            return (
              <Animated.View
                key={item.role}
                style={{
                  opacity: fadeAnim,
                  transform: [{ translateY: slideAnims[index] }],
                }}
              >
                <TouchableOpacity
                  style={styles.roleCard}
                  onPress={() => handleLogin(item.role)}
                  activeOpacity={0.85}
                  testID={`login-${item.role}`}
                >
                  <View style={[styles.roleIconContainer, { backgroundColor: item.color + '18' }]}>
                    <Icon size={24} color={item.color} />
                  </View>
                  <View style={styles.roleInfo}>
                    <Text style={styles.roleLabel}>{item.label}</Text>
                    <Text style={styles.roleDesc}>{item.desc}</Text>
                  </View>
                  <View style={[styles.roleArrow, { backgroundColor: item.color }]}>
                    <Text style={styles.arrowText}>→</Text>
                  </View>
                </TouchableOpacity>
              </Animated.View>
            );
          })}
        </View>

        <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
          <Text style={styles.footerText}>Version démo • Données simulées</Text>
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.primary,
  },
  loadingText: {
    color: Colors.white,
    fontSize: 16,
  },
  patternOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  patternCircle: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.white,
  },
  safeArea: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  logoContainer: {
    marginBottom: 16,
  },
  logoGradient: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  appName: {
    fontSize: 32,
    fontWeight: '800' as const,
    color: Colors.white,
    letterSpacing: -0.5,
  },
  tagline: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 6,
  },
  rolesContainer: {
    gap: 12,
  },
  selectLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.4)',
    fontWeight: '500' as const,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 4,
  },
  roleCard: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 16,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  roleIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleInfo: {
    flex: 1,
  },
  roleLabel: {
    fontSize: 17,
    fontWeight: '700' as const,
    color: Colors.white,
  },
  roleDesc: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 3,
  },
  roleArrow: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '700' as const,
  },
  footer: {
    alignItems: 'center',
    marginTop: 48,
  },
  footerText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.25)',
  },
});
