import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const RegisterScreen: React.FC = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [nombreCompleto, setNombreCompleto] = useState('');
  const [telefono, setTelefono] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const colorScheme = useColorScheme() ?? 'light';

  const validateForm = (): boolean => {
    if (!email.trim()) {
      Alert.alert('Error', 'El email es requerido');
      return false;
    }
    if (!nombreCompleto.trim()) {
      Alert.alert('Error', 'El nombre completo es requerido');
      return false;
    }
    if (!password) {
      Alert.alert('Error', 'La contraseña es requerida');
      return false;
    }
    if (password !== confirmPassword) {
      Alert.alert('Error', 'Las contraseñas no coinciden');
      return false;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'La contraseña debe tener al menos 6 caracteres');
      return false;
    }
    return true;
  };

  const handleRegister = async () => {
    if (!validateForm()) return;

    try {
      setLoading(true);
      await register(email, password, nombreCompleto, telefono);
      Alert.alert('Éxito', 'Cuenta creada exitosamente');
      if (navigation && navigation.navigate) navigation.navigate('Login');
    } catch (error: any) {
      Alert.alert('Error', error?.message || 'Error al registrar');
    } finally {
      setLoading(false);
    }
  };

  const colors = (AppColors as any)[colorScheme];

  return (
    <SafeAreaView style={[GlobalStyles.container, { backgroundColor: colors.background }]}>
      <AppStatusBar />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={[styles.headerSection, { backgroundColor: colors.gradient1 }]}>
            <Ionicons name="person-add" size={60} color={colors.buttonText} />
            <Text style={[styles.mainTitle, { color: colors.buttonText }]}>Crear Cuenta</Text>
            <Text style={[styles.subtitle, { color: colors.buttonText }]}>Únete a TigoApp hoy</Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={20} color={colors.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="Nombre Completo"
                placeholderTextColor={colors.muted}
                value={nombreCompleto}
                onChangeText={setNombreCompleto}
                editable={!loading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color={colors.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="Email"
                placeholderTextColor={colors.muted}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={!loading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="call-outline" size={20} color={colors.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="Teléfono (opcional)"
                placeholderTextColor={colors.muted}
                value={telefono}
                onChangeText={setTelefono}
                keyboardType="phone-pad"
                editable={!loading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="Contraseña"
                placeholderTextColor={colors.muted}
                secureTextEntry
                value={password}
                onChangeText={setPassword}
                editable={!loading}
              />
            </View>

            <View style={styles.inputContainer}>
              <Ionicons name="shield-checkmark-outline" size={20} color={colors.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { borderColor: colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="Confirmar Contraseña"
                placeholderTextColor={colors.muted}
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!loading}
              />
            </View>

            <TouchableOpacity 
              style={[GlobalStyles.button, { backgroundColor: colors.accent, marginTop: 8 }]} 
              onPress={handleRegister} 
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text style={[GlobalStyles.buttonText, { color: colors.buttonText }]}>✨ Crear Cuenta</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate && navigation.navigate('Login')}>
              <Text style={[styles.linkText, { color: colors.secondary }]}>
                ¿Ya tienes cuenta? <Text style={{ fontWeight: '700' }}>Inicia sesión</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  headerSection: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingTop: 70,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  mainTitle: {
    fontSize: 32,
    fontWeight: '900',
    marginTop: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
    opacity: 0.9,
  },
  formSection: {
    flex: 1,
    padding: 24,
  },
  inputContainer: {
    marginBottom: 16,
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 14,
    top: 16,
    zIndex: 1,
  },
  input: {
    borderWidth: 1.5,
    borderRadius: 12,
    paddingVertical: 14,
    paddingLeft: 44,
    paddingRight: 14,
    fontSize: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  linkText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 15,
  },
});
