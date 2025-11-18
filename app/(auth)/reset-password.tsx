import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useAuth } from '../../src/presentation/context/hooks/useAuth';
import { validateEmail } from '../../src/core/validators/validators';

const ResetPasswordScreen: React.FC<any> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState('');
  const { resetPassword } = useAuth();

  const handleResetPassword = async () => {
    if (!email?.trim()) {
      setEmailError('El email es requerido');
      return;
    }

    if (!validateEmail(email)) {
      setEmailError('Email inválido');
      return;
    }

    try {
      setIsLoading(true);
      await resetPassword(email);
      Alert.alert('Éxito', 'Revisa tu email para restablecer tu contraseña');
      navigation.navigate('Login');
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Error al restablecer contraseña');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-6">
        <TouchableOpacity onPress={() => navigation.goBack()} className="mb-6">
          <Text className="text-blue-600 font-semibold">← Atrás</Text>
        </TouchableOpacity>

        <View className="mb-8">
          <Text className="text-3xl font-bold text-gray-900">Restablecer Contraseña</Text>
          <Text className="text-gray-600 mt-2">Ingresa tu email para recibir instrucciones</Text>
        </View>

        <View className="mb-6">
          <Text className="text-gray-700 font-semibold mb-2">Email</Text>
          <TextInput
            className={`border rounded-lg p-3 ${emailError ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="correo@ejemplo.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setEmailError('');
            }}
            editable={!isLoading}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {emailError && <Text className="text-red-500 text-sm mt-1">{emailError}</Text>}
        </View>

        <TouchableOpacity
          className={`rounded-lg p-4 ${isLoading ? 'bg-blue-400' : 'bg-blue-600'}`}
          onPress={handleResetPassword}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-semibold text-lg">Enviar Email</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default ResetPasswordScreen;