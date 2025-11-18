import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, ActivityIndicator, ScrollView, Alert } from 'react-native';
import { useAuth } from '../../src/presentation/context/hooks/useAuth';
import { validateLoginForm } from '../../src/core/validators/validators';

const LoginScreen: React.FC<any> = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { login } = useAuth();

  const handleLogin = async () => {
    try {
      const validation = validateLoginForm(email, password);
      if (!validation.isValid) {
        setErrors(validation.errors);
        return;
      }

      setIsLoading(true);
      await login(email, password);
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Error al iniciar sesión');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScrollView className="flex-1 bg-white">
      <View className="p-6">
        <View className="justify-center items-center mb-8 mt-12">
          <Text className="text-4xl font-bold text-blue-600">Tigo</Text>
          <Text className="text-gray-600 mt-2">Planes Móviles Ecuador</Text>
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
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-semibold text-lg">Iniciar Sesión</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')} disabled={isLoading}>
          <Text className="text-center text-gray-600">
            ¿No tienes cuenta? <Text className="text-blue-600 font-semibold">Regístrate aquí</Text>
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => navigation.navigate('ResetPassword')}
          disabled={isLoading}
          className="mt-4"
        >
          <Text className="text-center text-blue-600">¿Olvidaste tu contraseña?</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

export default LoginScreen;