import React from 'react';
import { SafeAreaView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

export const WelcomeScreen: React.FC = ({ navigation }: any) => {
  const scheme = useColorScheme() ?? 'light';
  const colors = (AppColors as any)[scheme];

  return (
    <SafeAreaView style={[GlobalStyles.container, { backgroundColor: colors.background }]}> 
      <AppStatusBar />

      <LinearGradient colors={[colors.gradient1, colors.gradient2]} style={styles.hero}>
        <Ionicons name="phone-portrait" size={64} color={colors.buttonText} />
        <Text style={[styles.title, { color: colors.buttonText }]}>Bienvenido a Tigo App</Text>
        <Text style={[styles.subtitle, { color: colors.buttonText }]}>Descubre los mejores planes móviles</Text>
      </LinearGradient>

      <View style={styles.content}>
        <TouchableOpacity
          style={[styles.primaryButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('Catalog')}
          activeOpacity={0.9}
        >
          <Ionicons name="eye" size={18} color={colors.buttonText} style={{ marginRight: 8 }} />
          <Text style={[styles.primaryButtonText, { color: colors.buttonText }]}>Entrar como Invitado</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.outlineButton, { borderColor: colors.primary }]}
          onPress={() => navigation.navigate('Login')}
          activeOpacity={0.9}
        >
          <Text style={[styles.outlineText, { color: colors.primary }]}>Iniciar Sesión</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.outlineButton, { borderColor: colors.primary }]}
          onPress={() => navigation.navigate('Register')}
          activeOpacity={0.9}
        >
          <Text style={[styles.outlineText, { color: colors.primary }]}>Registrarse</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  hero: {
    width: '100%',
    paddingVertical: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 12,
  },
  subtitle: {
    fontSize: 14,
    marginTop: 6,
    opacity: 0.9,
  },
  content: {
    padding: 20,
    width: '100%'
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  outlineButton: {
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    borderWidth: 1,
    backgroundColor: 'transparent'
  },
  outlineText: {
    fontSize: 16,
    fontWeight: '600'
  }
});

export default WelcomeScreen;
