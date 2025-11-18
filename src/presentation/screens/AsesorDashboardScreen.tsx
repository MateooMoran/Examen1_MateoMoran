import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  Alert,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Plan } from '../../domain/entities/Plan';
import { ENV } from '../../config/env';
import { STORAGE_BUCKETS } from '../../config/constants';
import { SupabasePlanDataSource } from '../../data/datasources/SupabasePlanDataSource';
import { PlanRepository } from '../../data/repositories/PlanRepository';
import { GetPlansUseCase } from '../../domain/usecases/GetPlansUseCase';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const AsesorDashboardScreen: React.FC = ({ navigation }: any) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [unsubscribe, setUnsubscribe] = useState<(() => void) | null>(null);
  const scheme = useColorScheme() ?? 'light';

  useEffect(() => {
    loadPlans();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  const loadPlans = async () => {
    try {
      const dataSource = new SupabasePlanDataSource();
      const repository = new PlanRepository(dataSource);
      const useCase = new GetPlansUseCase(repository);

      const allPlans = await useCase.executeAll();
      setPlans(allPlans);

      const unsub = useCase.subscribeToChanges((updatedPlans) => {
        setPlans(updatedPlans);
      });

      setUnsubscribe(() => unsub);
    } catch (error) {
      console.error('Error al cargar planes:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderPlan = ({ item }: { item: Plan }) => {
    const colors = (AppColors as any)[scheme];
    
    let imageUri = item.imagen_url;
    if (imageUri && !imageUri.startsWith('http') && !imageUri.startsWith('data:')) {
      imageUri = `${ENV.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${STORAGE_BUCKETS.PLAN_IMAGES}/${imageUri}`;
    }

    return (
      <View style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.planImage} resizeMode="cover" />
        ) : (
          <View style={[styles.imagePlaceholder, { backgroundColor: colors.surface }]}> 
            <View style={styles.placeholderInner}>
              <Text style={[styles.placeholderInitials, { color: colors.muted }]}>{(item.nombre_comercial || 'Plan').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()}</Text>
              <Text style={[styles.placeholderPrice, { color: colors.primary }]}>${item.precio.toFixed(0)}</Text>
            </View>
          </View>
        )}
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.planName, { color: colors.text }]} numberOfLines={1}>{item.nombre_comercial}</Text>
              <Text style={[styles.price, { color: colors.primary }]}>${item.precio.toFixed(2)}/mes</Text>
            </View>
            <View style={[styles.statusBadge, { backgroundColor: item.activo ? colors.success : colors.danger }]}>
              <Text style={styles.statusText}>{item.activo ? 'ACTIVO' : 'INACTIVO'}</Text>
            </View>
          </View>

          <View style={styles.features}>
            <View style={styles.featureRow}>
              <Ionicons name="bar-chart-outline" size={14} color={colors.secondary} />
              <Text style={[styles.feature, { color: colors.muted }]}>{item.datos_moviles}</Text>
            </View>
            <View style={styles.featureRow}>
              <Ionicons name="call-outline" size={14} color={colors.secondary} />
              <Text style={[styles.feature, { color: colors.muted }]}>{item.minutos_voz}</Text>
            </View>
            <View style={styles.featureRow}>
              <Ionicons name="chatbubble-outline" size={14} color={colors.secondary} />
              <Text style={[styles.feature, { color: colors.muted }]}>{item.sms}</Text>
            </View>
          </View>

          <View style={styles.actions}>
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary }]} 
              onPress={() => navigation.navigate('EditPlan', { planId: item.id })}
            >
              <Ionicons name="pencil" size={16} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.secondary }]} 
              onPress={() => navigation.navigate('PlanDetail', { planId: item.id })}
            >
              <Ionicons name="eye" size={16} color="#FFF" />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.danger }]}
              onPress={() => handleDeletePlan(item.id)}
            >
              <Ionicons name="trash" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

    async function handleDeletePlan(planId: string) {
      Alert.alert('Eliminar plan', '¿Estás seguro que deseas eliminar este plan?', [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              const dataSource = new SupabasePlanDataSource();
              const repository = new PlanRepository(dataSource);
              await repository.deletePlan(planId);
              setPlans((prev) => prev.filter((p) => p.id !== planId));
              Alert.alert('Listo', 'El plan se eliminó correctamente');
            } catch (err) {
              console.error('Error eliminando plan:', err);
              Alert.alert('Error', 'No se pudo eliminar el plan. Intenta nuevamente.');
            }
          },
        },
      ]);
    }

  const colors = (AppColors as any)[scheme];

  if (loading) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <SafeAreaView style={[GlobalStyles.container, { backgroundColor: colors.background }]}>
      <AppStatusBar />
      <View style={[styles.header, { backgroundColor: colors.gradient1 }]}>
        <Text style={[styles.headerTitle, { color: colors.buttonText }]}>📱 Mis Planes</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ProfileTab', { screen: 'Profile' })}>
          <Ionicons name="person-circle-outline" size={28} color={colors.buttonText} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity 
        style={[styles.createButton, { backgroundColor: colors.accent }]} 
        onPress={() => navigation.navigate('CreatePlan')}
      >
        <Ionicons name="add-circle" size={20} color={colors.buttonText} />
        <Text style={[styles.createButtonText, { color: colors.buttonText }]}>Crear Nuevo Plan</Text>
      </TouchableOpacity>

      <FlatList 
        data={plans} 
        renderItem={renderPlan} 
        keyExtractor={(item) => item.id} 
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
    paddingTop: 50,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 4,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginVertical: 12,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  createButtonText: {
    fontWeight: '700',
    fontSize: 15,
  },
  list: {
    padding: 16,
  },
  card: {
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 6,
  },
  planImage: {
    width: '100%',
    height: 140,
  },
  imagePlaceholder: {
    width: '100%',
    height: 140,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    padding: 14,
  },
  placeholderInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderInitials: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 6,
  },
  placeholderPrice: {
    fontSize: 16,
    fontWeight: '700',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  planName: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 4,
  },
  price: {
    fontSize: 16,
    fontWeight: '800',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusText: {
    color: '#FFF',
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.8,
  },
  features: {
    gap: 6,
    marginBottom: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  feature: {
    fontSize: 12,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  actionButtonText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
});
 
