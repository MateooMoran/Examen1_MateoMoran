import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';

export const ResetPasswordScreen: React.FC = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const { resetPassword, user } = useAuth();
  const colorScheme = useColorScheme() ?? 'light';

  const handleResetPassword = async () => {
    const emailToUse = email || user?.email;

    if (!emailToUse) {
      Alert.alert('Error', 'Por favor ingresa un email válido');
      return;
    }

    try {
      setLoading(true);
      await resetPassword(emailToUse);
      setSent(true);
      Alert.alert(
        'Éxito',
        'Se ha enviado un enlace de recuperación a tu correo. Por favor revisa tu bandeja de entrada.'
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo enviar el enlace de recuperación');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: (AppColors as any)[colorScheme].background }]}>
      <View style={[styles.header, { backgroundColor: (AppColors as any)[colorScheme].background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: (AppColors as any)[colorScheme].text }]}>Restablecer Contraseña</Text>
      </View>

      <View style={styles.content}>
        {!sent ? (
          <>
            <Text style={[styles.description, { color: (AppColors as any)[colorScheme].muted }] }>
              Ingresa tu correo electrónico y te enviaremos un enlace para restablecer tu contraseña.
            </Text>

            <TextInput
              style={[styles.input, { color: (AppColors as any)[colorScheme].text }]}
              placeholder="Correo electrónico"
              value={email || user?.email || ''}
              onChangeText={setEmail}
              keyboardType="email-address"
              editable={!loading}
              placeholderTextColor="#ccc"
            />

            <TouchableOpacity style={[styles.button, { backgroundColor: (AppColors as any)[colorScheme].primary }, loading && styles.buttonDisabled]} onPress={handleResetPassword} disabled={loading}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={[styles.buttonText, { color: (AppColors as any)[colorScheme].buttonText }]}>Enviar Enlace</Text>
              )}
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.successContainer}>
            <Text style={styles.successIcon}>✓</Text>
            <Text style={[styles.successTitle, { color: (AppColors as any)[colorScheme].text }]}>Enlace Enviado</Text>
            <Text style={[styles.successMessage, { color: (AppColors as any)[colorScheme].muted }] }>
              Hemos enviado un enlace de recuperación a {email || user?.email}. Revisa tu correo y haz clic en el enlace para restablecer tu contraseña.
            </Text>
            <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.buttonText}>Volver</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },
  content: {
    padding: 20,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 25,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 12,
    marginBottom: 20,
    borderRadius: 8,
    fontSize: 16,
    color: '#000',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  successContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  successIcon: {
    fontSize: 60,
    color: '#34C759',
    marginBottom: 15,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 10,
  },
  successMessage: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
});
