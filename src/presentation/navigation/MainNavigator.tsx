import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useAuth } from '../context/hooks/useAuth';

// Pantallas de invitado
import { SplashScreen } from '../screens/SplashScreen';
import { CatalogScreen } from '../screens/CatalogScreen';
import { PlanDetailScreen } from '../screens/PlanDetailScreen';
import LoginScreen from '../screens/LoginScreen';
import { RegisterScreen } from '../screens/RegisterScreen';

// Pantallas usuario registrado
import { HomeScreen } from '../screens/HomeScreen';
import { MyPlansScreen } from '../screens/MyPlansScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { ResetPasswordScreen } from '../screens/ResetPasswordScreen';
import { MyContractionsScreen } from '../screens/MyContractionsScreen';
import { HireConfirmScreen } from '../screens/HireConfirmScreen';
import { ContractionDetailScreen } from '../screens/ContractionDetailScreen';
import { PlansCatalogScreen } from '../screens/PlansCatalogScreen';

// Pantallas asesor comercial
import { AdvisorPlansScreen } from '../screens/AdvisorPlansScreen';
import { AsesorContractionsScreen } from '../screens/AsesorContractionsScreen';
import { ChatScreen as AdvisorChatsScreen } from '../screens/ChatScreen';
import { ProfileScreen as AdvisorProfileScreen } from '../screens/ProfileScreen';
import { CreatePlanScreen } from '../screens/CreatePlanScreen';
import { EditPlanScreen } from '../screens/EditPlanScreen';
import { AsesorDashboardScreen } from '../screens/AsesorDashboardScreen';


const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// NOTE: This navigator was part of a pre-expo-router navigation setup.
// The project uses expo-router (file-based routing) under `app/` and
// `app/_layout.tsx` provides the root `AuthProvider` + `RootLayoutNav`.
// Keep this file only if you need a standalone react-navigation setup.
// Avoid mounting MainNavigator alongside expo-router to prevent nested
// NavigationContainers. App.tsx now delegates to `expo-router/entry`.

// Tabs para usuario registrado
function UserTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Inicio" component={HomeScreen} />
      <Tab.Screen name="MisPlanes" component={MyPlansScreen} />
      <Tab.Screen name="Chat" component={ChatScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Tabs para asesor comercial
function AdvisorTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Planes" component={AdvisorPlansScreen} />
      <Tab.Screen name="Solicitudes" component={AsesorContractionsScreen} />
      <Tab.Screen name="Chats" component={ChatScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// Stack para invitado
function GuestStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Catalogo" component={CatalogScreen} />
      <Stack.Screen name="DetallePlan" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: true, title: 'Iniciar sesión' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: true, title: 'Registro' }} />
    </Stack.Navigator>
  );
}

// Stack que envuelve las tabs del usuario para poder pushear pantallas adicionales
function UserStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="UserTabs" component={UserTabs} />
      <Stack.Screen name="PlanDetailFromUser" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      <Stack.Screen name="HireConfirm" component={HireConfirmScreen} options={{ headerShown: true, title: 'Confirmar contratación' }} />
      <Stack.Screen name="MyContractions" component={MyContractionsScreen} options={{ headerShown: true, title: 'Mis contrataciones' }} />
      <Stack.Screen name="ContractionDetail" component={ContractionDetailScreen} options={{ headerShown: true, title: 'Detalle contratación' }} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ headerShown: true, title: 'Restablecer contraseña' }} />
      <Stack.Screen name="CatalogFromUser" component={PlansCatalogScreen} options={{ headerShown: true, title: 'Catálogo' }} />
    </Stack.Navigator>
  );
}

// Stack para asesor comercial (envuelve tabs + CRUD)
function AdvisorStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdvisorTabs" component={AdvisorTabs} />
      <Stack.Screen name="CreatePlan" component={CreatePlanScreen} options={{ headerShown: true, title: 'Crear plan' }} />
      <Stack.Screen name="EditPlan" component={EditPlanScreen} options={{ headerShown: true, title: 'Editar plan' }} />
      <Stack.Screen name="AsesorContractions" component={AsesorContractionsScreen} options={{ headerShown: true, title: 'Contrataciones' }} />
      <Stack.Screen name="AsesorDashboard" component={AsesorDashboardScreen} options={{ headerShown: true, title: 'Dashboard' }} />
      <Stack.Screen name="PlanDetailFromAdvisor" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      <Stack.Screen name="AdvisorResetPassword" component={ResetPasswordScreen} options={{ headerShown: true, title: 'Restablecer contraseña' }} />
    </Stack.Navigator>
  );
}

export default function MainNavigator() {
  // Use defensive access because AuthContextType might not define 'loading'
  const auth = useAuth();
  const user = (auth as any)?.user;
  const loading = (auth as any)?.isLoading ?? (auth as any)?.loading ?? false;

  if (loading) return null;

  // Soportar user.role (inglés) o user.rol (español)
  const role = (user as any)?.rol ?? (user as any)?.role;

  if (!user) {
    return (
      <NavigationContainer>
        <GuestStack />
      </NavigationContainer>
    );
  }

  if (role === 'asesor_comercial' || role === 'advisor') {
    return (
      <NavigationContainer>
        <AdvisorStack />
      </NavigationContainer>
    );
  }

  // Usuario registrado
  return (
    <NavigationContainer>
      <UserStack />
    </NavigationContainer>
  );
}
