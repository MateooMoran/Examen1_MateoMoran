import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const SplashScreen: React.FC = ({ navigation }: any) => {
  const { isAuthenticated } = useAuth();
  const theme = useColorScheme() ?? 'light';
  const colors = (AppColors as any)[theme];

  React.useEffect(() => {
    if (isAuthenticated) {
      const parent = navigation.getParent && navigation.getParent();
      if (parent && parent.navigate) parent.navigate('HomeTab');
      else navigation.navigate('HomeTab');
    }
  }, [isAuthenticated]);

  return (
    <SafeAreaView style={[GlobalStyles.container, { backgroundColor: colors.background }]}> 
      <AppStatusBar />
      <LinearGradient colors={[colors.gradient1, colors.gradient2]} style={styles.heroSection}>
        <Ionicons name="phone-portrait" size={108} color={colors.buttonText} />
        <Text style={[styles.appTitle, { color: colors.buttonText }]}>TigoApp</Text>
        <Text style={[styles.tagline, { color: colors.buttonText }]}>Planes Móviles Ecuador</Text>
      </LinearGradient>

      <View style={styles.content}>
        <View style={[styles.featureCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
          <Ionicons name="rocket" size={28} color={colors.primary} />
          <Text style={[styles.featureTitle, { color: colors.text }]}>Mejores Planes</Text>
          <Text style={[styles.featureDesc, { color: colors.muted }]}>Ofertas y velocidad 4G/5G</Text>
        </View>

        <View style={[styles.featureCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
          <Ionicons name="shield-checkmark" size={28} color={colors.accent} />
          <Text style={[styles.featureTitle, { color: colors.text }]}>Protección</Text>
          <Text style={[styles.featureDesc, { color: colors.muted }]}>Seguridad y privacidad de tus datos</Text>
        </View>
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.9}
        >
          <Ionicons name="log-in" size={18} color={colors.buttonText} style={{ marginRight: 8 }} />
          <Text style={[styles.primaryButtonText, { color: colors.buttonText }]}>Iniciar Sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.secondaryButton, { borderColor: colors.primary }]}
          onPress={() => navigation.navigate('Register')}
          activeOpacity={0.9}
        >
          <Ionicons name="person-add" size={18} color={colors.primary} style={{ marginRight: 8 }} />
          <Text style={[styles.secondaryButtonText, { color: colors.primary }]}>Crear Cuenta</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => navigation.navigate('Catalog')}
        >
          <Ionicons name="eye" size={16} color={colors.secondary} />
          <Text style={[styles.guestText, { color: colors.secondary }]}>Explorar como Invitado</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  heroSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 60,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },
  appTitle: {
    fontSize: 48,
    fontWeight: '900',
    marginTop: 24,
    letterSpacing: -1,
  },
  tagline: {
    fontSize: 18,
    marginTop: 8,
    opacity: 0.9,
    fontWeight: '600',
  },
  content: {
    flexDirection: 'row',
    gap: 16,
    paddingHorizontal: 20,
    marginBottom: 40,
  },
  featureCard: {
    flex: 1,
    padding: 20,
    borderRadius: 16,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 12,
  },
  featureDesc: {
    fontSize: 12,
    marginTop: 6,
    textAlign: 'center',
  },
  buttons: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  guestButton: {
    paddingVertical: 16,
    alignItems: 'center',
  },
  guestText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
