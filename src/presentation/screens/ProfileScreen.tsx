import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';
import { useRouter } from 'expo-router';

export const ProfileScreen: React.FC = ({ navigation }: any) => {
  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const scheme = useColorScheme() ?? 'light';
  const colors = (AppColors as any)[scheme];
  const router = useRouter();

  const handleLogout = async () => {
    Alert.alert('Cerrar Sesión', '¿Estás seguro de que quieres cerrar sesión?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Sí, cerrar',
        style: 'destructive',
        onPress: async () => {
            try {
            setLoading(true);
            await logout();
            // Use router.replace to go to the guest splash route (expo-router)
            try {
              router.replace('/splash');
            } catch (e) {
              // fallback to navigating to Login if router fails
              navigation.navigate('Login');
            }
          } catch (error) {
            Alert.alert('Error', 'No se pudo cerrar la sesión');
          } finally {
            setLoading(false);
          }
        },
      },
    ]);
  };

  if (!user) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.muted }}>Cargando...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[GlobalStyles.container, { backgroundColor: colors.background }]}>
      <AppStatusBar />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header con gradiente */}
        <View style={[styles.profileHeader, { backgroundColor: colors.gradient1 }]}>
          <View style={styles.avatarContainer}>
            <View style={[styles.avatar, { backgroundColor: colors.buttonText }]}>
              <Ionicons name="person" size={48} color={colors.primary} />
            </View>
          </View>
          <Text style={[styles.userName, { color: colors.buttonText }]}>{user.nombre_completo}</Text>
          <View style={[styles.roleBadge, { backgroundColor: 'rgba(255,255,255,0.25)' }]}>
            <Text style={[styles.roleText, { color: colors.buttonText }]}>
              {user.rol === 'asesor_comercial' ? '⭐ Asesor Comercial' : '👤 Usuario Registrado'}
            </Text>
          </View>
        </View>

        <View style={styles.content}>
          {/* Info Cards */}
          <View style={[styles.infoCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
            <Ionicons name="mail-outline" size={24} color={colors.primary} />
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Email</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{user.email}</Text>
            </View>
          </View>

          {user.telefono && (
            <View style={[styles.infoCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
              <Ionicons name="call-outline" size={24} color={colors.secondary} />
              <View style={styles.infoContent}>
                <Text style={[styles.infoLabel, { color: colors.muted }]}>Teléfono</Text>
                <Text style={[styles.infoValue, { color: colors.text }]}>{user.telefono}</Text>
              </View>
            </View>
          )}

          <View style={[styles.infoCard, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
            <Ionicons name="calendar-outline" size={24} color={colors.accent} />
            <View style={styles.infoContent}>
              <Text style={[styles.infoLabel, { color: colors.muted }]}>Miembro desde</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {new Date(user.created_at).toLocaleDateString('es-ES')}
              </Text>
            </View>
          </View>

          {/* Botones de acción */}
          <TouchableOpacity
            style={[GlobalStyles.button, { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border }]}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={[GlobalStyles.buttonText, { color: colors.primary }]}> Editar Perfil</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[GlobalStyles.button, { backgroundColor: colors.surface, borderWidth: 1.5, borderColor: colors.border, marginTop: 12 }]}
            onPress={() => navigation.navigate('ResetPassword')}
          >
            <Text style={[GlobalStyles.buttonText, { color: colors.secondary }]}> Cambiar Contraseña</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[GlobalStyles.button, { backgroundColor: colors.danger, marginTop: 24 }]}
            onPress={handleLogout}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={[GlobalStyles.buttonText, { color: colors.buttonText }]}>Cerrar Sesión</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  profileHeader: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  avatarContainer: {
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  userName: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 8,
  },
  roleBadge: {
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  content: {
    padding: 20,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  infoContent: {
    marginLeft: 16,
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 4,
  },
});
