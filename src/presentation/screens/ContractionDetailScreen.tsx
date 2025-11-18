import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Contratacion } from '../../domain/entities/Contratacion';
import { SupabaseContratacionDataSource } from '../../data/datasources/SupabaseContratacionDataSource';
import { ContratacionRepository } from '../../data/repositories/ContratacionRepository';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';

export const ContractionDetailScreen: React.FC = ({ route, navigation }: any) => {
  const { contractionId } = route.params;
  const [contraction, setContraction] = useState<Contratacion | null>(null);
  const [loading, setLoading] = useState(true);
  const scheme = useColorScheme() ?? 'light';

  useEffect(() => {
    loadContraction();
  }, [contractionId]);

  const loadContraction = async () => {
    try {
      const dataSource = new SupabaseContratacionDataSource();
      const repository = new ContratacionRepository(dataSource);
      const data = await repository.getContratacionById(contractionId);
      setContraction(data);
    } catch (error) {
      console.error('Error al cargar contratación:', error);
      Alert.alert('Error', 'No se pudo cargar la contratación');
    } finally {
      setLoading(false);
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'activa':
        return 'Activa';
      case 'pendiente':
        return 'Pendiente';
      case 'cancelada':
        return 'Cancelada';
      case 'finalizada':
        return 'Finalizada';
      default:
        return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'activa':
        return '#34C759';
      case 'pendiente':
        return '#FF9500';
      case 'cancelada':
        return '#FF3B30';
      case 'finalizada':
        return '#999';
      default:
        return '#666';
    }
  };

  if (loading) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: (AppColors as any)[scheme].background }]}>
        <ActivityIndicator size="large" color={(AppColors as any)[scheme].primary} />
      </View>
    );
  }

  if (!contraction) {
    return (
      <View style={[styles.errorContainer, { backgroundColor: (AppColors as any)[scheme].background }]}>
        <Text style={[styles.errorText, { color: (AppColors as any)[scheme].muted }]}>No se encontró la contratación</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }]}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={[styles.backButtonText, { color: (AppColors as any)[scheme].primary }]}>← Atrás</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={[styles.title, { color: (AppColors as any)[scheme].text }]}>Detalles de Contratación</Text>

        <View style={styles.section}>
          <View style={styles.statusContainer}>
            <Text style={[styles.label, { color: (AppColors as any)[scheme].muted }]}>Estado</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(contraction.estado) },
              ]}
            >
              <Text style={styles.statusText}>
                {getStatusLabel(contraction.estado)}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: (AppColors as any)[scheme].muted }]}>Plan</Text>
            <Text style={[styles.value, { color: (AppColors as any)[scheme].text }]}>{contraction.plan_id}</Text>
          </View>

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: (AppColors as any)[scheme].muted }]}>Cliente</Text>
            <Text style={[styles.value, { color: (AppColors as any)[scheme].text }]}>{contraction.cliente_id}</Text>
          </View>

          {/* 'asesor_id' column not present in DB; remove display */}

          {contraction.numero_linea && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Número de Línea</Text>
              <Text style={styles.value}>{contraction.numero_linea}</Text>
            </View>
          )}

          <View style={styles.infoRow}>
            <Text style={[styles.label, { color: (AppColors as any)[scheme].muted }]}>Fecha de Inicio</Text>
            <Text style={[styles.value, { color: (AppColors as any)[scheme].text }]}>
              {new Date(contraction.fecha_inicio).toLocaleDateString('es-ES')}
            </Text>
          </View>

          {contraction.fecha_fin && (
            <View style={styles.infoRow}>
              <Text style={styles.label}>Fecha de Fin</Text>
              <Text style={styles.value}>
                {new Date(contraction.fecha_fin).toLocaleDateString('es-ES')}
              </Text>
            </View>
          )}

          {/* notas removed from UI because DB has no 'notas' column */}
        </View>

        <TouchableOpacity style={[styles.chatButton, { backgroundColor: (AppColors as any)[scheme].primary }]} onPress={() => navigation.navigate('Chat', { contractionId })}>
          <Text style={[styles.chatButtonText, { color: (AppColors as any)[scheme].buttonText }]}>💬 Ir al Chat</Text>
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
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorText: {
    fontSize: 16,
    color: '#999',
  },
  backButton: {
    paddingHorizontal: 20,
    paddingTop: 15,
    paddingBottom: 5,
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
  section: {
    marginBottom: 25,
  },
  statusContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  label: {
    fontSize: 14,
    color: '#999',
    fontWeight: '500',
  },
  value: {
    fontSize: 14,
    color: '#000',
    fontWeight: '600',
    flex: 1,
    textAlign: 'right',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  statusBadge: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 4,
  },
  statusText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  notesContainer: {
    backgroundColor: '#f9f9f9',
    padding: 15,
    borderRadius: 8,
    marginTop: 10,
  },
  notesText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginTop: 8,
  },
  chatButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  chatButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
