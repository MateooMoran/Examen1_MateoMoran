import React, { useEffect, useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Image,
  Switch,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { SupabasePlanDataSource } from '../../data/datasources/SupabasePlanDataSource';
import { supabase } from '../../config/supabase';
import { PlanRepository } from '../../data/repositories/PlanRepository';
import { GetPlansUseCase } from '../../domain/usecases/GetPlansUseCase';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';
import { AppStatusBar } from '../components/AppStatusBar';

export const EditPlanScreen: React.FC = ({ route, navigation }: any) => {
  const { planId } = route.params;
  const [nombre, setNombre] = useState('');
  const [segmento, setSegmento] = useState('');
  const [publicoObjetivo, setPublicoObjetivo] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [precio, setPrecio] = useState('');
  const [datos, setDatos] = useState('');
  const [minutos, setMinutos] = useState('');
  const [sms, setSms] = useState('');
  const [activo, setActivo] = useState(true);
  const [image, setImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const scheme = useColorScheme() ?? 'light';

  useEffect(() => {
    loadPlan();
  }, [planId]);

  const loadPlan = async () => {
    try {
      const dataSource = new SupabasePlanDataSource();
      const repository = new PlanRepository(dataSource);
      const useCase = new GetPlansUseCase(repository);

      const plan = await useCase.executeById(planId);
      setNombre(plan.nombre_comercial);
      setSegmento(plan.segmento || '');
      setPublicoObjetivo(plan.publico_objetivo || '');
      setWhatsapp(plan.whatsapp || '');
      setPrecio(plan.precio.toString());
      setDatos(plan.datos_moviles);
      setMinutos(plan.minutos_voz);
      setSms(plan.sms);
      setActivo(plan.activo);
      setImage(plan.imagen_url || null);
    } catch (error) {
      Alert.alert('Error', 'No se pudo cargar el plan');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permiso denegado', 'Se necesitan permisos para acceder a la galería. Por favor habilítalos en la configuración.');
        return;
      }
      const mediaTypes = (ImagePicker as any).MediaTypeOptions?.Images ?? (ImagePicker as any).MediaType?.Images ?? undefined;
      const result = await ImagePicker.launchImageLibraryAsync({
        ...(mediaTypes ? { mediaTypes } : {}),
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setImage(result.assets[0].uri);
      }
    } catch (error) {
      console.warn('pickImage error', error);
      Alert.alert('Error', 'No se pudo seleccionar la imagen');
    }
  };

  const handleUpdatePlan = async () => {
    if (!nombre.trim() || !segmento.trim() || !precio || !datos.trim() || !minutos.trim() || !sms.trim() || !whatsapp.trim()) {
      Alert.alert('Error', 'Completa todos los campos requeridos');
      return;
    }

    // Verify perfil exists and is asesor_comercial before attempting upload
    try {
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;
      if (!userId) {
        Alert.alert('Sesión inválida', 'Inicia sesión antes de actualizar el plan');
        return;
      }

      const { data: perfil, error: perfilErr } = await supabase.from('perfiles').select('id,rol').eq('id', userId).single();
      if (perfilErr || !perfil) {
        Alert.alert('Perfil no disponible', 'Tu perfil aún no existe en el servidor. Espera unos segundos o contacta al administrador.');
        return;
      }
      if (perfil.rol !== 'asesor_comercial') {
        Alert.alert('Acceso denegado', 'Solo asesores comerciales pueden actualizar planes.');
        return;
      }
    } catch (err) {
      console.error('[EditPlan] perfil check failed', err);
      Alert.alert('Error', 'No se pudo verificar el perfil. Intenta de nuevo.');
      return;
    }

    try {
      setSaving(true);
      const dataSource = new SupabasePlanDataSource();
      const repository = new PlanRepository(dataSource);

      const updateData: any = {
        nombre_comercial: nombre,
        segmento: segmento,
        publico_objetivo: publicoObjetivo || null,
        precio: parseFloat(precio),
        datos_moviles: datos,
        minutos_voz: minutos,
        sms,
        whatsapp: whatsapp,
        activo,
      };

      if (image) {
        // If the image is a local URI (not http), convert to Blob and pass to update
        if (!image.startsWith('http')) {
          try {
            // Keep local uri and metadata and let storage layer normalize the file
            const resp = await fetch(image);
            const mime = resp.headers?.get?.('Content-Type') || 'image/jpeg';
            const filename = image.split('/').pop() || 'image.jpg';
            updateData.imageLocalUri = image;
            updateData.imageFilename = filename;
            updateData.imageMime = mime;
          } catch (err) {
            console.warn('Failed to read image uri metadata', err);
          }
        } else {
          updateData.imagen_url = image;
        }
      }

      await repository.updatePlan(planId, updateData);

      Alert.alert('Éxito', 'Plan actualizado correctamente', [
        {
          text: 'OK',
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo actualizar el plan');
    } finally {
      setSaving(false);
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
    <ScrollView style={[styles.container, { backgroundColor: (AppColors as any)[scheme].background }]}>
      <View style={[styles.header, { backgroundColor: (AppColors as any)[scheme].background }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={[styles.backButton, { color: (AppColors as any)[scheme].primary }]}>← Atrás</Text>
        </TouchableOpacity>
        <Text style={[styles.title, { color: (AppColors as any)[scheme].text }]}>Editar Plan</Text>
      </View>

      <View style={styles.content}>
        <TouchableOpacity style={styles.imageContainer} onPress={pickImage}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <View style={styles.imagePlaceholder}>
              <Text style={styles.imagePlaceholderText}>📸</Text>
              <Text style={styles.imagePlaceholderLabel}>Cambiar Imagen</Text>
            </View>
          )}
        </TouchableOpacity>

        <Text style={[styles.label, { color: (AppColors as any)[scheme].text }]}>Nombre del Plan *</Text>
        <TextInput style={[styles.input, { color: (AppColors as any)[scheme].text, borderColor: (AppColors as any)[scheme].border }]} value={nombre} onChangeText={setNombre} editable={!saving} placeholderTextColor="#ccc" />

        <Text style={[styles.label, { color: (AppColors as any)[scheme].text }]}>Segmento *</Text>
        <TextInput style={[styles.input, { color: (AppColors as any)[scheme].text, borderColor: (AppColors as any)[scheme].border }]} value={segmento} onChangeText={setSegmento} editable={!saving} placeholderTextColor="#ccc" />

        <Text style={[styles.label, { color: (AppColors as any)[scheme].text }]}>Público objetivo</Text>
        <TextInput style={[styles.input, styles.multilineInput, { color: (AppColors as any)[scheme].text, borderColor: (AppColors as any)[scheme].border }]} value={publicoObjetivo} onChangeText={setPublicoObjetivo} multiline numberOfLines={2} editable={!saving} placeholderTextColor="#ccc" />

        <Text style={[styles.label, { color: (AppColors as any)[scheme].text }]}>WhatsApp de contacto *</Text>
        <TextInput style={[styles.input, { color: (AppColors as any)[scheme].text, borderColor: (AppColors as any)[scheme].border }]} value={whatsapp} onChangeText={setWhatsapp} editable={!saving} placeholderTextColor="#ccc" />

        <Text style={styles.label}>Precio (Mensual) *</Text>
        <TextInput
          style={styles.input}
          value={precio}
          onChangeText={setPrecio}
          keyboardType="decimal-pad"
          editable={!saving}
          placeholderTextColor="#ccc"
        />

        <Text style={styles.label}>Datos Móviles *</Text>
        <TextInput
          style={styles.input}
          value={datos}
          onChangeText={setDatos}
          editable={!saving}
          placeholderTextColor="#ccc"
        />

        <Text style={styles.label}>Minutos de Voz *</Text>
        <TextInput
          style={styles.input}
          value={minutos}
          onChangeText={setMinutos}
          editable={!saving}
          placeholderTextColor="#ccc"
        />

        <Text style={styles.label}>SMS *</Text>
        <TextInput
          style={styles.input}
          value={sms}
          onChangeText={setSms}
          editable={!saving}
          placeholderTextColor="#ccc"
        />

        <View style={styles.switchContainer}>
          <Text style={styles.label}>Estado del Plan</Text>
          <Switch
            value={activo}
            onValueChange={setActivo}
            disabled={saving}
            trackColor={{ false: '#FF3B30', true: '#34C759' }}
          />
          <Text style={styles.switchLabel}>{activo ? 'Activo' : 'Inactivo'}</Text>
        </View>

        <TouchableOpacity style={[styles.button, { backgroundColor: (AppColors as any)[scheme].primary }, saving && styles.buttonDisabled]} onPress={handleUpdatePlan} disabled={saving}>
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={[styles.buttonText, { color: (AppColors as any)[scheme].buttonText }]}>Guardar Cambios</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity style={[styles.cancelButton, { borderColor: (AppColors as any)[scheme].border }]} onPress={() => navigation.goBack()} disabled={saving}>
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
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  imageContainer: {
    marginBottom: 20,
    borderRadius: 8,
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 200,
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#f0f0f0',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },
  imagePlaceholderText: {
    fontSize: 40,
    marginBottom: 8,
  },
  imagePlaceholderLabel: {
    fontSize: 14,
    color: '#999',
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
    fontSize: 14,
    color: '#000',
  },
  multilineInput: {
    textAlignVertical: 'top',
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingVertical: 12,
  },
  switchLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 10,
  },
  button: {
    backgroundColor: '#34C759',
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
