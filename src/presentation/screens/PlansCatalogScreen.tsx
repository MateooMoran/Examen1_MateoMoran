import React, { useEffect, useState } from 'react';
import { View, ScrollView, Text, StyleSheet, ActivityIndicator, FlatList } from 'react-native';
import { Plan } from '../../domain/entities/Plan';
import { SupabasePlanDataSource } from '../../data/datasources/SupabasePlanDataSource';
import { PlanRepository } from '../../data/repositories/PlanRepository';
import { GetPlansUseCase } from '../../domain/usecases/GetPlansUseCase';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';

export const PlansCatalogScreen: React.FC = ({ navigation }: any) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth();
  const scheme = useColorScheme() ?? 'light';

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const dataSource = new SupabasePlanDataSource();
      const repository = new PlanRepository(dataSource);
      const useCase = new GetPlansUseCase(repository);

      if (isAuthenticated && user?.rol === 'asesor_comercial') {
        const allPlans = await useCase.executeAll();
        setPlans(allPlans);
      } else {
        const activePlans = await useCase.executeActive();
        setPlans(activePlans);
      }

      // Suscribirse a cambios en tiempo real
      const unsubscribe = useCase.subscribeToChanges((updatedPlans) => {
        setPlans(updatedPlans);
      });

      return unsubscribe;
    } catch (error) {
      console.error('Error al cargar planes:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderPlan = ({ item }: { item: Plan }) => (
    <View style={[styles.card, { backgroundColor: (AppColors as any)[scheme].card }] }>
      <Text style={[styles.planName, { color: (AppColors as any)[scheme].text }]}>{item.nombre_comercial}</Text>
      <Text style={[styles.price, { color: (AppColors as any)[scheme].primary }]}>${item.precio}/mes</Text>
      <Text style={[styles.detail, { color: (AppColors as any)[scheme].muted }]}>📊 Datos: {item.datos_moviles}</Text>
      <Text style={[styles.detail, { color: (AppColors as any)[scheme].muted }]}>☎️ Minutos: {item.minutos_voz}</Text>
      <Text style={[styles.detail, { color: (AppColors as any)[scheme].muted }]}>💬 SMS: {item.sms}</Text>
    </View>
  );

  if (loading) return <ActivityIndicator size="large" style={styles.loader} color={(AppColors as any)[scheme].primary} />;

  return (
    <View style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }]}>
      <FlatList
        data={plans}
        renderItem={renderPlan}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  list: {
    padding: 15,
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    marginBottom: 15,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  planName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  price: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: 'bold',
    marginBottom: 10,
  },
  detail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
  },
});
