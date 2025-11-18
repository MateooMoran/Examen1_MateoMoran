import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeScreen } from '../../src/presentation/screens/HomeScreen';
import { MyPlansScreen } from '../../src/presentation/screens/MyPlansScreen';
import { ChatScreen } from '../../src/presentation/screens/ChatScreen';
import { ProfileScreen } from '../../src/presentation/screens/ProfileScreen';
import { EditProfileScreen } from '../../src/presentation/screens/EditProfileScreen';
import { PlanDetailScreen } from '../../src/presentation/screens/PlanDetailScreen';
import { MyContractionsScreen } from '../../src/presentation/screens/MyContractionsScreen';
import { HireConfirmScreen } from '../../src/presentation/screens/HireConfirmScreen';
import { ContractionDetailScreen } from '../../src/presentation/screens/ContractionDetailScreen';
import { ResetPasswordScreen } from '../../src/presentation/screens/ResetPasswordScreen';
import { CatalogScreen } from '../../src/presentation/screens/CatalogScreen';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { AppColors } from '../../src/presentation/styles/colors';
import { useAuth } from '../../src/presentation/context/hooks/useAuth';
import { useRouter } from 'expo-router';
import { TouchableOpacity, Text, Alert } from 'react-native';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function HomeStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="MyPlans" component={MyPlansScreen} />
      <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      <Stack.Screen name="HireConfirm" component={HireConfirmScreen} options={{ headerShown: true, title: 'Confirmar contratación' }} />
      <Stack.Screen name="MyContractions" component={MyContractionsScreen} options={{ headerShown: true, title: 'Mis contrataciones' }} />
      <Stack.Screen name="ContractionDetail" component={ContractionDetailScreen} options={{ headerShown: true, title: 'Detalle contratación' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: true, title: 'Chat' }} />
    </Stack.Navigator>
  );
}

function CatalogStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Catalog" component={CatalogScreen} />
      <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      <Stack.Screen name="HireConfirm" component={HireConfirmScreen} options={{ headerShown: true, title: 'Confirmar contratación' }} />
    </Stack.Navigator>
  );
}

function ProfileStack() {
  const { logout } = useAuth();
  const router = useRouter();
  const scheme = useColorScheme() ?? 'light';

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          headerShown: true,
          title: 'Perfil',
          headerRight: () => (
            <TouchableOpacity
              onPress={() => {
                Alert.alert('Cerrar sesión', '¿Deseas cerrar sesión?', [
                  { text: 'Cancelar', style: 'cancel' },
                  {
                    text: 'Sí, cerrar',
                    style: 'destructive',
                    onPress: async () => {
                      try {
                        await logout();
                        router.replace('/splash');
                      } catch (err) {
                        console.warn('Logout failed', err);
                      }
                    },
                  },
                ]);
              }}
              style={{ paddingHorizontal: 12 }}
            >
              <Text style={{ color: (AppColors as any)[scheme].primary }}>Cerrar sesión</Text>
            </TouchableOpacity>
          ),
        }}
      />
      <Stack.Screen name="EditProfile" component={EditProfileScreen} options={{ headerShown: true, title: 'Editar Perfil' }} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ headerShown: true, title: 'Restablecer contraseña' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: true, title: 'Chat' }} />
    </Stack.Navigator>
  );
}

function ChatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ChatList" component={ChatScreen} options={{ headerShown: true, title: 'Chats' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: true, title: 'Chat' }} />
    </Stack.Navigator>
  );
}

const RegisteredLayout: React.FC = () => {
  const scheme = useColorScheme() ?? 'light';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'HomeTab') iconName = 'home-outline';
          else if (route.name === 'CatalogTab') iconName = 'list-outline';
          else if (route.name === 'ChatTab') iconName = 'chatbubble-outline';
          else if (route.name === 'ProfileTab') iconName = 'person-outline';
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: (AppColors as any)[scheme].primary,
        tabBarInactiveTintColor: (AppColors as any)[scheme].muted,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeStack} options={{ title: 'Inicio' }} />
      <Tab.Screen name="CatalogTab" component={CatalogStack} options={{ title: 'Catálogo' }} />
      <Tab.Screen name="ChatTab" component={ChatStack} options={{ title: 'Chat' }} />
      <Tab.Screen name="ProfileTab" component={ProfileStack} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
};

export default RegisteredLayout;
