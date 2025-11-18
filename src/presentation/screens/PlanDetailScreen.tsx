import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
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
import { useAuth } from '../context/hooks/useAuth';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const PlanDetailScreen: React.FC = ({ route, navigation }: any) => {
  const { planId } = route.params;
  const [plan, setPlan] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated, user } = useAuth();
  const scheme = useColorScheme() ?? 'light';

  useEffect(() => {
    loadPlan();
  }, [planId]);

  const loadPlan = async () => {
    try {
      const dataSource = new SupabasePlanDataSource();
      const repository = new PlanRepository(dataSource);
      const useCase = new GetPlansUseCase(repository);
      const planData = await useCase.executeById(planId);
      setPlan(planData);
    } catch (error) {
      console.error('Error al cargar plan:', error);
      Alert.alert('Error', 'No se pudo cargar el plan');
    } finally {
      setLoading(false);
    }
  };

  const handleHire = () => {
    if (!isAuthenticated) {
      Alert.alert('Requiere Autenticación', 'Debes iniciar sesión para contratar un plan', [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Iniciar Sesión', onPress: () => navigation.navigate('Login') },
      ]);
      return;
    }

    navigation.navigate('HireConfirm', { planId, plan });
  };

  if (loading) {
    return (
      <View style={[styles.loaderContainer, { backgroundColor: (AppColors as any)[scheme].background }]}>
        <ActivityIndicator size="large" color={(AppColors as any)[scheme].primary} />
      </View>
    );
  }

  if (!plan) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>No se encontró el plan</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }] }>
      <TouchableOpacity
        style={styles.backButton}
        onPress={() => navigation.goBack()}
      >
        <Text style={[styles.backButtonText, { color: (AppColors as any)[scheme].primary }]}>← Atrás</Text>
      </TouchableOpacity>

      {plan.imagen_url && (() => {
        let uri = plan.imagen_url;
        if (uri && !uri.startsWith('http') && !uri.startsWith('data:')) {
          uri = `${ENV.SUPABASE_URL.replace(/\/$/,'')}/storage/v1/object/public/${STORAGE_BUCKETS.PLAN_IMAGES}/${uri}`;
        }
        return <Image source={{ uri }} style={styles.headerImage} />;
      })()}

      <View style={styles.content}>
        <Text style={[styles.title, { color: (AppColors as any)[scheme].text }]}>{plan.nombre_comercial}</Text>
        <Text style={[styles.price, { color: (AppColors as any)[scheme].primary }]}>${plan.precio.toFixed(2)}</Text>
        <Text style={[styles.priceLabel, { color: (AppColors as any)[scheme].muted }]}>por mes</Text>

        {plan.publico_objetivo && (
          <Text style={[styles.description, { color: (AppColors as any)[scheme].muted }]}>{plan.publico_objetivo}</Text>
        )}

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: (AppColors as any)[scheme].text }]}>Características Principales</Text>

          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>📊</Text>
            <View style={styles.featureContent}>
              <Text style={[styles.featureLabel, { color: (AppColors as any)[scheme].muted }]}>Datos Móviles</Text>
              <Text style={[styles.featureValue, { color: (AppColors as any)[scheme].text }]}>{plan.datos_moviles}</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>☎️</Text>
            <View style={styles.featureContent}>
              <Text style={styles.featureLabel}>Minutos de Voz</Text>
              <Text style={styles.featureValue}>{plan.minutos_voz}</Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <Text style={styles.featureIcon}>💬</Text>
            <View style={styles.featureContent}>
              <Text style={styles.featureLabel}>SMS</Text>
              <Text style={styles.featureValue}>{plan.sms}</Text>
            </View>
          </View>

                  {plan.redes_sociales && (
                    <View style={[styles.benefitsContainer, { backgroundColor: (AppColors as any)[scheme].card }] }>
                      <Text style={[styles.benefitsTitle, { color: (AppColors as any)[scheme].text }]}>Redes Sociales</Text>
                      <Text style={[styles.benefitItem, { color: (AppColors as any)[scheme].muted }]}>{plan.redes_sociales}</Text>
                    </View>
                  )}
        </View>

        {isAuthenticated && user?.rol === 'asesor_comercial' && (
          <TouchableOpacity style={[styles.editButton, { backgroundColor: (AppColors as any)[scheme].primary }]} onPress={() => navigation.navigate('EditPlan', { planId })}>
            <Text style={[styles.editButtonText, { color: (AppColors as any)[scheme].buttonText }]}>✏️ Editar Plan</Text>
          </TouchableOpacity>
        )}

        {(!isAuthenticated || user?.rol !== 'asesor_comercial') && (
          <TouchableOpacity style={[styles.hireButton, { backgroundColor: (AppColors as any)[scheme].primary }]} onPress={handleHire}>
            <Text style={[styles.hireButtonText, { color: (AppColors as any)[scheme].buttonText }]}>Contratar Plan</Text>
          </TouchableOpacity>
        )}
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
  headerImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 10,
  },
  price: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  priceLabel: {
    fontSize: 14,
    color: '#999',
    marginBottom: 20,
  },
  description: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 20,
  },
  section: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
    marginBottom: 15,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
    paddingBottom: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  featureIcon: {
    fontSize: 24,
    marginRight: 15,
  },
  featureContent: {
    flex: 1,
  },
  featureLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 3,
  },
  featureValue: {
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  benefitsContainer: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
  },
  benefitsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000',
    marginBottom: 10,
  },
  benefitItem: {
    fontSize: 12,
    color: '#666',
    marginBottom: 6,
    lineHeight: 18,
  },
  hireButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  hireButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  editButton: {
    backgroundColor: '#34C759',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  editButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
