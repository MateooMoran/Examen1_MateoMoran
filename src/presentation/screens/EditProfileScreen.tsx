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
import { SupabaseAuthDataSource } from '../../data/datasources/SupabaseAuthDataSource';
import { AuthRepository } from '../../data/repositories/AuthRepository';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';

export const EditProfileScreen: React.FC = ({ navigation }: any) => {
  const { user } = useAuth();
  const [nombreCompleto, setNombreCompleto] = useState(user?.nombre_completo || '');
  const [telefono, setTelefono] = useState(user?.telefono || '');
  const [loading, setLoading] = useState(false);
  const scheme = useColorScheme() ?? 'light';

  const handleSaveChanges = async () => {
    if (!nombreCompleto.trim()) {
      Alert.alert('Error', 'El nombre completo es requerido');
      return;
    }

    if (!user?.id) {
      Alert.alert('Error', 'Usuario no identificado');
      return;
    }

    try {
      setLoading(true);
      const dataSource = new SupabaseAuthDataSource();
      const repository = new AuthRepository(dataSource);

      await repository.updateProfile(user.id, {
        nombre_completo: nombreCompleto,
        telefono,
      });

      Alert.alert('Éxito', 'Perfil actualizado correctamente', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo actualizar el perfil');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }]}>
      <View style={[styles.header, { backgroundColor: (AppColors as any)[scheme].background }] }>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backButton, { color: (AppColors as any)[scheme].primary }]}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: (AppColors as any)[scheme].text }]}>Editar Perfil</Text>
      </View>

      <View style={styles.content}>
        <Text style={[styles.label, { color: (AppColors as any)[scheme].text }]}>Nombre Completo</Text>
        <TextInput style={[styles.input, { color: (AppColors as any)[scheme].text, borderColor: (AppColors as any)[scheme].border }]} placeholder="Nombre completo" value={nombreCompleto} onChangeText={setNombreCompleto} editable={!loading} placeholderTextColor="#ccc" />

        <Text style={[styles.label, { color: (AppColors as any)[scheme].text }]}>Teléfono</Text>
        <TextInput style={[styles.input, { color: (AppColors as any)[scheme].text, borderColor: (AppColors as any)[scheme].border }]} placeholder="Número de teléfono" value={telefono} onChangeText={setTelefono} keyboardType="phone-pad" editable={!loading} placeholderTextColor="#ccc" />

        <Text style={[styles.label, { color: (AppColors as any)[scheme].text }]}>Email (No editable)</Text>
        <View style={[styles.disabledInput, { backgroundColor: (AppColors as any)[scheme].card, borderColor: (AppColors as any)[scheme].border }]}>
          <Text style={[styles.disabledText, { color: (AppColors as any)[scheme].muted }]}>{user?.email}</Text>
        </View>

        <TouchableOpacity style={[styles.button, { backgroundColor: (AppColors as any)[scheme].primary }, loading && styles.buttonDisabled]} onPress={handleSaveChanges} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.buttonText, { color: (AppColors as any)[scheme].buttonText }]}>Guardar Cambios</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.cancelButton, { borderColor: (AppColors as any)[scheme].border }]} onPress={() => navigation.goBack()} disabled={loading}>
          <Text style={[styles.cancelButtonText, { color: (AppColors as any)[scheme].muted }]}>Cancelar</Text>
        </TouchableOpacity>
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
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    color: '#000',
  },
  disabledInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#f5f5f5',
  },
  disabledText: {
    fontSize: 16,
    color: '#999',
  },
  button: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 12,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontWeight: '600',
    fontSize: 16,
  },
});
