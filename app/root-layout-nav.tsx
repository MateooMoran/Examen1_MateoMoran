import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';
import { useAuth } from '../src/presentation/context/hooks/useAuth';
import { UserRole } from '../src/config/constants';

// Importar layouts (default exports)
import AuthLayout from './(auth)/_layout';
import GuestLayout from './(guest)/_layout';
import RegisteredLayout from './(registered)/_layout';
import AdvisorLayout from './(advisor)/_layout';

const Stack = createNativeStackNavigator();

const RootLayoutNav: React.FC = () => {
  const auth = useAuth() as any;

  const isLoading = auth?.isLoading ?? auth?.loading ?? false;
  const isSignedIn = auth?.isSignedIn ?? auth?.isAuthenticated ?? !!auth?.user ?? false;
  const userRole = auth?.userRole ?? auth?.user?.rol ?? auth?.user?.role ?? null;

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!isSignedIn ? (
        // For unauthenticated users, show the Guest flow starting at Welcome
        <Stack.Screen
          name="GuestStack"
          component={GuestLayout}
          options={{ animationEnabled: false }}
        />
      ) : userRole === UserRole.ASESOR_COMERCIAL ? (
        <Stack.Screen
          name="AdvisorStack"
          component={AdvisorLayout}
          options={{ animationEnabled: false }}
        />
      ) : (
        <Stack.Screen
          name="RegisteredStack"
          component={RegisteredLayout}
          options={{ animationEnabled: false }}
        />
      )}
    </Stack.Navigator>
  );
};

export default RootLayoutNav;