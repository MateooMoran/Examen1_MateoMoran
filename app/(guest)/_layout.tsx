import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import WelcomeScreen from '../../src/presentation/screens/WelcomeScreen';
import { SplashScreen } from '../../src/presentation/screens/SplashScreen';
import { CatalogScreen } from '../../src/presentation/screens/CatalogScreen';
import { PlanDetailScreen } from '../../src/presentation/screens/PlanDetailScreen';
import LoginScreen from '../../src/presentation/screens/LoginScreen';
import { RegisterScreen } from '../../src/presentation/screens/RegisterScreen';
import { ResetPasswordScreen } from '../../src/presentation/screens/ResetPasswordScreen';

const Stack = createNativeStackNavigator();

const GuestLayout: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Welcome" component={WelcomeScreen} />
      <Stack.Screen name="Splash" component={SplashScreen} />
      <Stack.Screen name="Catalog" component={CatalogScreen} />
      <Stack.Screen name="PlanDetail" component={PlanDetailScreen} options={{ headerShown: true, title: 'Detalle del plan' }} />
      <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: true, title: 'Iniciar sesión' }} />
      <Stack.Screen name="Register" component={RegisterScreen} options={{ headerShown: true, title: 'Crear cuenta' }} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ headerShown: true, title: 'Restablecer contraseña' }} />
    </Stack.Navigator>
  );
};

export default GuestLayout;
