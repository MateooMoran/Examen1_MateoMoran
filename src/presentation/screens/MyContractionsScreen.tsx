import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Contratacion } from '../../domain/entities/Contratacion';
import { SupabaseContratacionDataSource } from '../../data/datasources/SupabaseContratacionDataSource';
import { ContratacionRepository } from '../../data/repositories/ContratacionRepository';
import { GetContratacionesUseCase } from '../../domain/usecases/GetContratacionesUseCase';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const MyContractionsScreen: React.FC = ({ navigation }: any) => {
  const [contractions, setContractions] = useState<Contratacion[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const [unsubscribe, setUnsubscribe] = useState<(() => void) | null>(null);
  const scheme = useColorScheme() ?? 'light';

  useEffect(() => {
    if (user?.id) {
      loadContractions();
    }
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user?.id]);

  const loadContractions = async () => {
    if (!user?.id) return;

    try {
      const dataSource = new SupabaseContratacionDataSource();
      const repository = new ContratacionRepository(dataSource);
      const useCase = new GetContratacionesUseCase(repository);

      const contractionsData = await useCase.executeByCliente(user.id);
      setContractions(contractionsData);

      const unsub = useCase.subscribeToChanges((updated) => {
        setContractions(updated);
      });

      setUnsubscribe(() => unsub);
    } catch (error) {
      console.error('Error al cargar contratos:', error);
    } finally {
      setLoading(false);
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

  const renderContraction = ({ item }: { item: Contratacion }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: (AppColors as any)[scheme].card, shadowColor: (AppColors as any)[scheme].shadow }]}
      onPress={() => navigation.navigate('ContractionDetail', { contractionId: item.id })}
    >
      <View style={styles.header}>
        <View style={styles.planInfo}>
          <Ionicons name="phone-portrait" size={20} color={(AppColors as any)[scheme].primary} style={styles.planIcon} />
          <View>
            <Text style={[styles.planName, { color: (AppColors as any)[scheme].text }]}>{(item.plan && item.plan.nombre_comercial) || item.plan_id}</Text>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={12} color={(AppColors as any)[scheme].muted} />
              <Text style={[styles.date, { color: (AppColors as any)[scheme].muted }]}>{item.fecha_inicio ? new Date(item.fecha_inicio).toLocaleDateString('es-ES') : '—'}</Text>
            </View>
          </View>
        </View>
        <View
          style={[
            styles.statusBadge,
            { backgroundColor: getStatusColor(item.estado) },
          ]}
        >
          <Ionicons
            name={item.estado === 'activa' ? 'checkmark-circle' : item.estado === 'pendiente' ? 'time' : 'close-circle'}
            size={14}
            color="#fff"
            style={styles.statusIcon}
          />
          <Text style={styles.statusText}>{getStatusLabel(item.estado)}</Text>
        </View>
      </View>

      {item.numero_linea && (
        <View style={styles.lineRow}>
          <Ionicons name="call-outline" size={14} color={(AppColors as any)[scheme].muted} />
          <Text style={[styles.lineNumber, { color: (AppColors as any)[scheme].textSecondary }]}>Línea: {item.numero_linea}</Text>
        </View>
      )}

      <TouchableOpacity
        style={[styles.chatButton, { backgroundColor: (AppColors as any)[scheme].primary }]}
        onPress={() => navigation.navigate('Chat', { contractionId: item.id })}
      >
        <Ionicons name="chatbubble-outline" size={16} color="#fff" style={styles.chatIcon} />
        <Text style={styles.chatButtonText}>Contactar Asesor</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: (AppColors as any)[scheme].background }]}>
        <ActivityIndicator size="large" color={(AppColors as any)[scheme].primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }]}>
      <AppStatusBar />
      <View style={[styles.headerContainer, { backgroundColor: scheme === 'dark' ? (AppColors as any)[scheme].gradient1 : (AppColors as any)[scheme].gradient2 }]}>
        <Ionicons name="albums" size={28} color="#fff" />
        <Text style={styles.title}>Mis Contrataciones</Text>
      </View>

      {contractions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="document-text-outline" size={80} color={(AppColors as any)[scheme].muted} />
          <Text style={[styles.emptyText, { color: (AppColors as any)[scheme].muted }]}>No tienes contrataciones</Text>
          <TouchableOpacity style={[styles.browseButton, { backgroundColor: (AppColors as any)[scheme].primary }]} onPress={() => {
            const parent = navigation.getParent && navigation.getParent();
            if (parent && parent.navigate) parent.navigate('CatalogTab');
            else navigation.navigate('Catalog');
          }}>
            <Ionicons name="search" size={18} color="#fff" style={styles.buttonIcon} />
            <Text style={styles.browseButtonText}>Ver Planes</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={contractions}
          renderItem={renderContraction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 6,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: -0.5,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  list: {
    padding: 16,
  },
  card: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  planInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
  },
  planIcon: {
    marginTop: 2,
  },
  planName: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  date: {
    fontSize: 12,
    fontWeight: '500',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusIcon: {
    marginTop: -1,
  },
  statusText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  lineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 12,
  },
  lineNumber: {
    fontSize: 14,
    fontWeight: '600',
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  chatIcon: {
    marginTop: -1,
  },
  chatButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
  },
  browseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonIcon: {
    marginTop: -1,
  },
  browseButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
});
