import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LoginScreen from './login';
import RegisterScreen from './register';
import ResetPasswordScreen from './reset-password';

const Stack = createNativeStackNavigator();

const AuthLayout: React.FC = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={LoginScreen} />
      <Stack.Screen name="Register" component={RegisterScreen} />
      <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} />
    </Stack.Navigator>
  );
};

export default AuthLayout;