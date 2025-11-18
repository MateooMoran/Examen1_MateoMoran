import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Contratacion } from '../../domain/entities/Contratacion';
import { GetContratacionesUseCase } from '../../domain/usecases/GetContratacionesUseCase';
import { useAuth } from '../context/hooks/useAuth';
import { SupabaseContratacionDataSource } from '../../data/datasources/SupabaseContratacionDataSource';
import { ContratacionRepository } from '../../data/repositories/ContratacionRepository';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const AsesorContractionsScreen: React.FC = ({ navigation }: any) => {
  const [contractions, setContractions] = useState<Contratacion[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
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

      const contractionsData = await useCase.executeByAsesor(user.id);
      setContractions(contractionsData);

      const unsub = useCase.subscribeToChanges((updated) => {
        setContractions(updated);
      });

      setUnsubscribe(() => unsub);
    } catch (error) {
      console.error('Error al cargar contratos:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadContractions();
  };

  const pendingContractions = contractions.filter((c) => c.estado === 'pendiente');
  const activeContractions = contractions.filter((c) => c.estado === 'activa');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'activa':
        return '#34C759';
      case 'pendiente':
        return '#FF9500';
      case 'cancelada':
        return '#FF3B30';
      default:
        return '#666';
    }
  };

  const renderContraction = ({ item }: { item: Contratacion }) => (
    <View style={[styles.card, { backgroundColor: (AppColors as any)[scheme].card, shadowColor: (AppColors as any)[scheme].shadow }]}> 
      <View style={styles.header}>
        <View style={styles.clientInfo}>
          <Ionicons name="person-circle-outline" size={20} color={(AppColors as any)[scheme].primary} style={styles.clientIcon} />
          <View>
            <Text style={[styles.clientName, { color: (AppColors as any)[scheme].text }]}>Cliente: {item.cliente?.nombre_completo ?? item.cliente_id}</Text>
            <View style={styles.dateRow}>
              <Ionicons name="calendar-outline" size={12} color={(AppColors as any)[scheme].muted} />
              <Text style={[styles.date, { color: (AppColors as any)[scheme].muted }]}>
                {new Date(item.fecha_inicio ?? item.created_at).toLocaleDateString('es-ES')}
              </Text>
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
          <Text style={styles.statusText}>
            {item.estado === 'pendiente' ? 'Pendiente' : item.estado === 'activa' ? 'Activa' : item.estado}
          </Text>
        </View>
      </View>

      <View style={styles.planRow}>
        <Ionicons name="phone-portrait" size={14} color={(AppColors as any)[scheme].muted} />
        <Text style={[styles.planInfo, { color: (AppColors as any)[scheme].textSecondary }]}>Plan: {item.plan?.nombre_comercial ?? item.plan_id}</Text>
      </View>

      <View style={styles.actionRow}>
        {item.estado === 'pendiente' && (
          <TouchableOpacity style={styles.acceptButton} onPress={async () => await handleChangeStatus(item.id, 'activa')}>
            <Ionicons name="checkmark-circle" size={20} color="#fff" />
            <Text style={styles.actionText}>Aceptar</Text>
          </TouchableOpacity>
        )}

        {item.estado === 'pendiente' && (
          <TouchableOpacity style={styles.rejectButton} onPress={async () => await handleChangeStatus(item.id, 'cancelada')}>
            <Ionicons name="close-circle" size={20} color="#fff" />
            <Text style={styles.actionText}>Rechazar</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity style={[styles.chatButton, { backgroundColor: (AppColors as any)[scheme].primary }]} onPress={() => navigation.navigate('ChatTab', { screen: 'Chats', params: { contractionId: item.id } })}>
          <Ionicons name="chatbubble-outline" size={18} color="#fff" />
          <Text style={styles.chatButtonText}>Chat</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const handleChangeStatus = async (id: string, status: string) => {
    try {
      setLoading(true);
      const dataSource = new SupabaseContratacionDataSource();
      const repository = new ContratacionRepository(dataSource);
      await repository.updateStatus(id, status as any);
      await loadContractions();
    } catch (error) {
      console.error('Error updating status', error);
    } finally {
      setLoading(false);
    }
  };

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
        <Ionicons name="document-text" size={28} color="#fff" />
        <Text style={styles.title}>Contrataciones</Text>
      </View>

      {contractions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Ionicons name="folder-open-outline" size={80} color={(AppColors as any)[scheme].muted} />
          <Text style={[styles.emptyText, { color: (AppColors as any)[scheme].muted }]}>No hay contrataciones</Text>
        </View>
      ) : (
        <FlatList
          data={contractions}
          renderItem={renderContraction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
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
  clientInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    flex: 1,
  },
  clientIcon: {
    marginTop: 2,
  },
  clientName: {
    fontSize: 16,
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
  planRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  planInfo: {
    fontSize: 14,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
  },
  acceptButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#34C759',
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  rejectButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FF3B30',
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chatButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  actionText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  chatButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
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
});
