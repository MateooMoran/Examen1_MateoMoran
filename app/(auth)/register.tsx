import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useAuth } from '../../src/presentation/context/hooks/useAuth';
import { validateRegisterForm } from '../../src/core/validators/validators';

const RegisterScreen: React.FC<any> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nombre, setNombre] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const { register } = useAuth();

  const handleRegister = async () => {
    // sanitize input
    const safeEmail = (email ?? '').toString().trim().toLowerCase();
    try {
      const validation = validateRegisterForm(safeEmail, password, nombre);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      setIsLoading(true);
      setServerError(null);
      await register(safeEmail, password, nombre);

      Alert.alert('Éxito', 'Cuenta creada. Verifica tu email.');
      navigation.navigate('Login');
    } catch (error: any) {
      const msg = error instanceof Error ? error.message : 'Error al registrarse';
      setServerError(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-6">
        <View className="justify-center items-center mb-8 mt-12">
          <Text className="text-4xl font-bold text-blue-600">Crear Cuenta</Text>
          <Text className="text-gray-600 mt-2">Tigo Ecuador</Text>
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">Nombre Completo</Text>
          <TextInput
            className={`border rounded-lg p-3 ${errors.nombre ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="Juan Pérez"
            value={nombre}
            onChangeText={(text) => {
              setNombre(text);
              setErrors({ ...errors, nombre: '' });
            }}
            editable={!isLoading}
          />
          {errors.nombre && <Text className="text-red-500 text-sm mt-1">{errors.nombre}</Text>}
        </View>

        <View className="mb-4">
          <Text className="text-gray-700 font-semibold mb-2">Email</Text>
          <TextInput
            className={`border rounded-lg p-3 ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="correo@ejemplo.com"
            value={email}
            onChangeText={(text) => {
              setEmail(text);
              setErrors({ ...errors, email: '' });
            }}
            editable={!isLoading}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          {errors.email && <Text className="text-red-500 text-sm mt-1">{errors.email}</Text>}
        </View>

        {serverError && (
          <View className="mb-4">
            <Text className="text-red-600 text-sm">{serverError}</Text>
          </View>
        )}

        <View className="mb-6">
          <Text className="text-gray-700 font-semibold mb-2">Contraseña</Text>
          <TextInput
            className={`border rounded-lg p-3 ${errors.password ? 'border-red-500' : 'border-gray-300'}`}
            placeholder="••••••••"
            value={password}
            onChangeText={(text) => {
              setPassword(text);
              setErrors({ ...errors, password: '' });
            }}
            editable={!isLoading}
            secureTextEntry
          />
          {errors.password && <Text className="text-red-500 text-sm mt-1">{errors.password}</Text>}
        </View>

        <TouchableOpacity
          className={`rounded-lg p-4 mb-4 ${isLoading ? 'bg-blue-400' : 'bg-blue-600'}`}
          onPress={handleRegister}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-semibold text-lg">Crear Cuenta</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')} disabled={isLoading}>
          <Text className="text-center text-gray-600">
            ¿Ya tienes cuenta? <Text className="text-blue-600 font-semibold">Inicia sesión</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default RegisterScreen;