import React from 'react';
import { View, Text } from 'react-native';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';

export function MyPlansScreen() {
  const scheme = useColorScheme() ?? 'light';
  return (
    <View style={[GlobalStyles.container, { backgroundColor: (AppColors as any)[scheme].background, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: (AppColors as any)[scheme].muted }}>Mis Planes (placeholder). Sustituye por tu pantalla real desde src/presentation/screens/</Text>
    </View>
  );
}
