import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet, Alert, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/hooks/useAuth';
import { supabase, TABLES } from '../../config/supabase';
import { VALIDATION_RULES } from '../../config/constants';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

const LoginScreen: React.FC = ({ navigation }: any) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const validateEmail = (value: string) => {
    if (!value.trim()) {
      setEmailError('El email es requerido');
      return false;
    }
    if (!VALIDATION_RULES.EMAIL_REGEX.test(value)) {
      setEmailError('Formato de email inválido');
      return false;
    }
    setEmailError(null);
    return true;
  };

  const validatePassword = (value: string) => {
    if (!value) {
      setPasswordError('La contraseña es requerida');
      return false;
    }
    if (value.length < VALIDATION_RULES.PASSWORD_MIN_LENGTH) {
      setPasswordError(`La contraseña debe tener al menos ${VALIDATION_RULES.PASSWORD_MIN_LENGTH} caracteres`);
      return false;
    }
    setPasswordError(null);
    return true;
  };

  const isFormValid = () => {
    return VALIDATION_RULES.EMAIL_REGEX.test(email) && password.length >= VALIDATION_RULES.PASSWORD_MIN_LENGTH;
  };

  const handleLogin = async () => {
    const emailOk = validateEmail(email);
    const passwordOk = validatePassword(password);
    if (!emailOk || !passwordOk) return;

    try {
      setLoading(true);
      setErrorMessage(null);
      await login(email, password);
    } catch (error: any) {
      const msg = (error && error.message) ? error.message : 'No se pudo iniciar sesión';
      setErrorMessage(msg);
    } finally {
      setLoading(false);
    }
  };


  const theme = useColorScheme() ?? 'light';
  const colors = (AppColors as any)[theme];

  return (
    <SafeAreaView style={[GlobalStyles.container, { backgroundColor: colors.background }]}>
      <AppStatusBar />
      <KeyboardAvoidingView 
        style={{ flex: 1 }} 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <View style={styles.content}>
          <View style={[styles.headerSection, { backgroundColor: colors.gradient1 }]}>
            <Ionicons name="phone-portrait" size={60} color={colors.buttonText} />
            <Text style={[styles.mainTitle, { color: colors.buttonText }]}>¡Bienvenido!</Text>
            <Text style={[styles.subtitle, { color: colors.buttonText }]}>Inicia sesión para continuar</Text>
          </View>

          <View style={styles.formSection}>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={20} color={colors.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { borderColor: emailError ? colors.danger : colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="Email"
                placeholderTextColor={colors.muted}
                value={email}
                onChangeText={(text) => { setEmail(text); setErrorMessage(null); }}
                editable={!loading}
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>
            {emailError ? (
              <Text style={[styles.errorText, { color: colors.danger }]}>{emailError}</Text>
            ) : null}

            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={20} color={colors.muted} style={styles.inputIcon} />
              <TextInput
                style={[styles.input, { borderColor: passwordError ? colors.danger : colors.border, backgroundColor: colors.surface, color: colors.text }]}
                placeholder="Contraseña"
                placeholderTextColor={colors.muted}
                secureTextEntry
                value={password}
                onChangeText={(text) => { setPassword(text); setErrorMessage(null); }}
                editable={!loading}
              />
            </View>
            {passwordError ? (
              <Text style={[styles.errorText, { color: colors.danger }]}>{passwordError}</Text>
            ) : null}

            <TouchableOpacity 
              style={[GlobalStyles.button, { backgroundColor: colors.primary, opacity: (loading || !isFormValid()) ? 0.6 : 1, marginTop: 8 }]} 
              onPress={handleLogin} 
              disabled={loading || !isFormValid()}
            >
              <Text style={[GlobalStyles.buttonText, { color: colors.buttonText }]}>
                {loading ? 'Cargando...' : ' Iniciar Sesión'}
              </Text>
            </TouchableOpacity>
            
            {errorMessage && (
              <View style={[styles.errorContainer, { backgroundColor: colors.danger + '15', borderColor: colors.danger }]}>
                <Ionicons name="alert-circle" size={20} color={colors.danger} />
                <Text style={[styles.errorMessage, { color: colors.danger }]}>{errorMessage}</Text>
              </View>
            )}

            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
              <Text style={[styles.linkText, { color: colors.secondary }]}>
                ¿No tienes cuenta? <Text style={{ fontWeight: '700' }}>Regístrate</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingTop: 80,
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
  errorText: {
    fontSize: 12,
    marginTop: -10,
    marginBottom: 12,
    marginLeft: 4,
    fontWeight: '600',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginTop: 12,
  },
  errorMessage: {
    flex: 1,
    fontWeight: '600',
    fontSize: 13,
  },
  linkText: {
    textAlign: 'center',
    marginTop: 20,
    fontSize: 15,
  },
});
