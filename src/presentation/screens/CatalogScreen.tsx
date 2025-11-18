import React, { useEffect, useState } from 'react';
import {
  View,
  FlatList,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Image,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Plan } from '../../domain/entities/Plan';
import { ENV } from '../../config/env';
import { STORAGE_BUCKETS } from '../../config/constants';
import { SupabasePlanDataSource } from '../../data/datasources/SupabasePlanDataSource';
import { PlanRepository } from '../../data/repositories/PlanRepository';
import { GetPlansUseCase } from '../../domain/usecases/GetPlansUseCase';
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const CatalogScreen: React.FC = ({ navigation }: any) => {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth();
  const [unsubscribe, setUnsubscribe] = useState<(() => void) | null>(null);
  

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

      const plansToShow = isAuthenticated && user?.rol === 'asesor_comercial'
        ? await useCase.executeAll()
        : await useCase.executeActive();

      setPlans(plansToShow);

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
    // use colors from component scope (hooks must not be called inside renderers)
    const colors = (AppColors as any)[theme];
    
    let imageUri = item.imagen_url;
    if (imageUri && !imageUri.startsWith('http') && !imageUri.startsWith('data:')) {
      imageUri = `${ENV.SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/${STORAGE_BUCKETS.PLAN_IMAGES}/${imageUri}`;
    }

    return (
      <TouchableOpacity
        style={[styles.card, { backgroundColor: colors.card, shadowColor: colors.shadow }]}
        onPress={() => navigation.navigate('PlanDetail', { planId: item.id })}
        activeOpacity={0.9}
      >
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.cardImage} resizeMode="cover" />
        ) : (
          <View style={[styles.cardImagePlaceholder, { backgroundColor: colors.surface }]}>
            <View style={styles.catalogPlaceholderInner}>
              <Text style={[styles.catalogPlaceholderInitials, { color: colors.muted }]}>{(item.nombre_comercial || 'Plan').split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()}</Text>
              <Text style={[styles.catalogPlaceholderPrice, { color: colors.primary }]}>${item.precio.toFixed(0)}</Text>
            </View>
          </View>
        )}

        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <Text style={[styles.planName, { color: colors.text }]} numberOfLines={1}>
              {item.nombre_comercial}
            </Text>
            {!item.activo && (
              <View style={[styles.inactiveBadge, { backgroundColor: colors.danger }]}>
                <Text style={styles.badgeText}>INACTIVO</Text>
              </View>
            )}
          </View>

          <Text style={[styles.price, { color: colors.primary }]}>
            ${item.precio.toFixed(2)}
            <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>/mes</Text>
          </Text>

          <View style={styles.features}>
            <View style={styles.featureRow}>
              <Ionicons name="bar-chart-outline" size={16} color={colors.secondary} />
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>{item.datos_moviles}</Text>
            </View>
            <View style={styles.featureRow}>
              <Ionicons name="call-outline" size={16} color={colors.secondary} />
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>{item.minutos_voz}</Text>
            </View>
            <View style={styles.featureRow}>
              <Ionicons name="chatbubble-outline" size={16} color={colors.secondary} />
              <Text style={[styles.featureText, { color: colors.textSecondary }]}>{item.sms}</Text>
            </View>
          </View>

          {item.publico_objetivo && (
            <Text style={[styles.description, { color: colors.muted }]} numberOfLines={2}>
              {item.publico_objetivo}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  const theme = useColorScheme() ?? 'light';
  const colors = (AppColors as any)[theme];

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
        <Text style={[styles.headerTitle, { color: colors.buttonText }]}>✨ Planes Móviles</Text>
        {!isAuthenticated ? (
          <TouchableOpacity onPress={() => navigation.navigate('Welcome')}>
            <Ionicons name="arrow-back" size={24} color={colors.buttonText} />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={() => navigation.navigate('ProfileTab')}>
            <Ionicons name="person-circle-outline" size={28} color={colors.buttonText} />
          </TouchableOpacity>
        )}
      </View>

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
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  list: {
    padding: 16,
  },
  card: {
    borderRadius: 20,
    marginBottom: 20,
    overflow: 'hidden',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
  cardImage: {
    width: '100%',
    height: 180,
  },
  cardImagePlaceholder: {
    width: '100%',
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContent: {
    padding: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  planName: {
    fontSize: 20,
    fontWeight: '700',
    flex: 1,
  },
  inactiveBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
    color: '#FFF',
    letterSpacing: 1,
  },
  price: {
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 12,
  },
  priceLabel: {
    fontSize: 16,
    fontWeight: '600',
  },
  features: {
    gap: 8,
    marginBottom: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  featureText: {
    fontSize: 14,
    fontWeight: '500',
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginTop: 4,
  },
  catalogPlaceholderInner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  catalogPlaceholderInitials: {
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 6,
  },
  catalogPlaceholderPrice: {
    fontSize: 16,
    fontWeight: '700',
  },
});
