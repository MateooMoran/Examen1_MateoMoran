import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { useAuth } from '../context/hooks/useAuth';
import { AppStatusBar } from '../components/AppStatusBar';

export const HomeScreen: React.FC = ({ navigation }: any) => {
  const scheme = useColorScheme() ?? 'light';
  const colors = (AppColors as any)[scheme];
  const { user } = useAuth();

  return (
    <SafeAreaView style={[GlobalStyles.container, { backgroundColor: colors.background }]}>
      <AppStatusBar />
      <View style={[styles.header, { backgroundColor: colors.gradient1 }]}>
        <View>
          <Text style={[styles.greeting, { color: colors.buttonText }]}>¡Hola! 👋</Text>
          <Text style={[styles.userName, { color: colors.buttonText }]}>
            {user?.nombre_completo ?? 'Usuario'}
          </Text>
        </View>
        <TouchableOpacity onPress={() => navigation.navigate('ProfileTab')}>
          <Ionicons name="person-circle-outline" size={40} color={colors.buttonText} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Accesos Rápidos</Text>
        
        <View style={styles.quickActions}>
          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]} 
            onPress={() => navigation.navigate('CatalogTab')}
          >
            <Ionicons name="grid-outline" size={32} color={colors.secondary} />
            <Text style={[styles.actionTitle, { color: colors.text }]}>Catálogo</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]} 
            onPress={() => navigation.navigate('MyContractions')}
          >
            <Ionicons name="document-text-outline" size={32} color={colors.accent} />
            <Text style={[styles.actionTitle, { color: colors.text }]}>Contrataciones</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.actionCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]} 
            onPress={() => navigation.navigate('ProfileTab')}
          >
            <Ionicons name="settings-outline" size={32} color={colors.warning} />
            <Text style={[styles.actionTitle, { color: colors.text }]}>Mi Perfil</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
    paddingTop: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 6,
  },
  greeting: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  actionCard: {
    width: '47%',
    aspectRatio: 1,
    borderRadius: 20,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  actionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 12,
    textAlign: 'center',
  },
});
