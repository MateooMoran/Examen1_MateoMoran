import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { useAuth } from '../context/hooks/useAuth';
import { SupabaseContratacionDataSource } from '../../data/datasources/SupabaseContratacionDataSource';
import { ContratacionRepository } from '../../data/repositories/ContratacionRepository';
import { CreateContratacionUseCase } from '../../domain/usecases/CreateContratacionUseCase';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';

export const HireConfirmScreen: React.FC = ({ route, navigation }: any) => {
  const { planId, plan } = route.params;
  const { user } = useAuth();
  // notas removed because DB table 'contrataciones' does not contain this column
  const [loading, setLoading] = useState(false);
  const scheme = useColorScheme() ?? 'light';

  const handleConfirmHire = async () => {
    if (!user?.id) {
      Alert.alert('Error', 'Usuario no identificado');
      return;
    }

    try {
      setLoading(true);

      // Necesitamos obtener un asesor - en producción esto sería más sofisticado
      // Por ahora usamos el primer asesor disponible
      const dataSource = new SupabaseContratacionDataSource();
      const repository = new ContratacionRepository(dataSource);
      const useCase = new CreateContratacionUseCase(repository);

      await useCase.execute(user.id, 'asesor-default', planId);

      Alert.alert('Éxito', 'Plan contratado exitosamente. Un asesor se contactará pronto.', [
        {
          text: 'OK',
          onPress: () => {
            const parent = navigation.getParent && navigation.getParent();
            // If we are inside a nested stack inside tabs, navigate to the HomeTab and then to MyContractions
            if (parent && parent.navigate) {
              try {
                parent.navigate('HomeTab', { screen: 'MyContractions' });
                return;
              } catch (e) {
                // fallback to direct navigate
              }
              // last-resort attempt
              parent.navigate('MyContractions');
            } else {
              navigation.navigate('MyContractions');
            }
          },
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo contratar el plan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }]}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={[styles.backButtonText, { color: (AppColors as any)[scheme].primary }]}>← Atrás</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, { color: (AppColors as any)[scheme].text }]}>Confirmar Contratación</Text>

        <View style={[styles.summary, { backgroundColor: (AppColors as any)[scheme].card }] }>
          <View style={styles.summaryRow}>
            <Text style={[styles.label, { color: (AppColors as any)[scheme].muted }]}>Plan Seleccionado:</Text>
            <Text style={[styles.value, { color: (AppColors as any)[scheme].text }]}>{plan.nombre_comercial}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Precio Mensual:</Text>
            <Text style={styles.value}>${plan.precio.toFixed(2)}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Cliente:</Text>
            <Text style={styles.value}>{user?.nombre_completo}</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.label}>Email:</Text>
            <Text style={styles.value}>{user?.email}</Text>
          </View>
        </View>

        {/* Notas removed: the contrataciones table does not have a 'notas' column */}

        <View style={styles.terms}>
          <Text style={styles.termsText}>
            Al contratar este plan, aceptas los términos y condiciones de servicio de Tigo.
            Un asesor comercial se contactará contigo en breve.
          </Text>
        </View>

        <TouchableOpacity style={[styles.confirmButton, { backgroundColor: (AppColors as any)[scheme].primary }, loading && styles.buttonDisabled]} onPress={handleConfirmHire} disabled={loading}>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.confirmButtonText, { color: (AppColors as any)[scheme].buttonText }]}>Confirmar Contratación</Text>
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
  backButton: {
    paddingHorizontal: 20,
    paddingTop: 15,
  },
  backButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 20,
  },
  summary: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 15,
    marginBottom: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  label: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
    marginBottom: 10,
  },
  notesInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#000',
    textAlignVertical: 'top',
  },
  terms: {
    backgroundColor: '#FFF9E6',
    borderLeftWidth: 4,
    borderLeftColor: '#FFB800',
    padding: 12,
    borderRadius: 4,
    marginBottom: 20,
  },
  termsText: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  confirmButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  confirmButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButton: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});
