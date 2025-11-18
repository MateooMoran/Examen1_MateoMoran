import React from 'react';
import { Alert, TouchableOpacity, Text } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AdvisorPlansScreen } from '../../src/presentation/screens/AdvisorPlansScreen';
import { CreatePlanScreen } from '../../src/presentation/screens/CreatePlanScreen';
import { EditPlanScreen } from '../../src/presentation/screens/EditPlanScreen';
import { PlanDetailScreen } from '../../src/presentation/screens/PlanDetailScreen';
import { AsesorContractionsScreen } from '../../src/presentation/screens/AsesorContractionsScreen';
import { AsesorDashboardScreen } from '../../src/presentation/screens/AsesorDashboardScreen';
import { ChatScreen } from '../../src/presentation/screens/ChatScreen';
import { ProfileScreen } from '../../src/presentation/screens/ProfileScreen';
import { EditProfileScreen } from '../../src/presentation/screens/EditProfileScreen';
import { ResetPasswordScreen } from '../../src/presentation/screens/ResetPasswordScreen';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme } from '../../hooks/use-color-scheme';
import { AppColors } from '../../src/presentation/styles/colors';
import { useAuth } from '../../src/presentation/context/hooks/useAuth';
import { useRouter } from 'expo-router';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function DashboardStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={AsesorDashboardScreen} />
      <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      <Stack.Screen name="CreatePlan" component={CreatePlanScreen} options={{ headerShown: true, title: 'Crear plan' }} />
      <Stack.Screen name="EditPlan" component={EditPlanScreen} options={{ headerShown: true, title: 'Editar plan' }} />
    </Stack.Navigator>
  );
}

// PlansStack moved inside AdvisorLayout so it can access auth/router for the logout button

function ChatStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Chats" component={ChatScreen} options={{ headerShown: true, title: 'Chats' }} />
      <Stack.Screen name="Chat" component={ChatScreen} options={{ headerShown: true, title: 'Chat' }} />
    </Stack.Navigator>
  );
}



const AdvisorLayout: React.FC = () => {
  const scheme = useColorScheme() ?? 'light';
  const { logout } = useAuth();
  const router = useRouter();

  function ProfileStack() {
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
      </Stack.Navigator>
    );
  }

  function PlansStack() {
    return (
      <Stack.Navigator initialRouteName="Solicitudes" screenOptions={{ headerShown: false }}>
        <Stack.Screen
          name="Solicitudes"
          component={AsesorContractionsScreen}
          options={{ headerShown: true, title: 'Solicitudes' }}
        />
        <Stack.Screen name="CreatePlan" component={CreatePlanScreen} options={{ headerShown: true, title: 'Crear plan' }} />
        <Stack.Screen name="EditPlan" component={EditPlanScreen} options={{ headerShown: true, title: 'Editar plan' }} />
        <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      </Stack.Navigator>
    );
  }

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ color, size }) => {
          let iconName = 'home-outline';
          if (route.name === 'DashboardTab') iconName = 'home-outline';
          else if (route.name === 'PlansTab') iconName = 'list-outline';
          else if (route.name === 'ChatTab') iconName = 'chatbubble-outline';
          else if (route.name === 'ProfileTab') iconName = 'person-outline';
          return <Ionicons name={iconName as any} size={size} color={color} />;
        },
        tabBarActiveTintColor: (AppColors as any)[scheme].primary,
        tabBarInactiveTintColor: (AppColors as any)[scheme].muted,
      })}
    >
      <Tab.Screen name="DashboardTab" component={DashboardStack} options={{ title: 'Inicio' }} />
      <Tab.Screen name="PlansTab" component={PlansStack} options={{ title: 'Solicitudes' }} />
      <Tab.Screen name="ChatTab" component={ChatStack} options={{ title: 'Chats' }} />
      <Tab.Screen name="ProfileTab" component={ProfileStack} options={{ title: 'Perfil' }} />
    </Tab.Navigator>
  );
};

export default AdvisorLayout;
