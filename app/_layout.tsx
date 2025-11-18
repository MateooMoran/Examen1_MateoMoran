import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AuthProvider } from '../src/presentation/context/AuthContext';
import RootLayoutNav from './root-layout-nav';

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}