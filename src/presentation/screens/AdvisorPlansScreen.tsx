import React from 'react';
import { View, Text } from 'react-native';
import { useColorScheme } from '../../../hooks/use-color-scheme';
import { AppColors } from '../styles/colors';
import { GlobalStyles } from '../styles/global';

export function AdvisorPlansScreen() {
  const scheme = useColorScheme() ?? 'light';
  return (
    <View style={[GlobalStyles.container, { backgroundColor: (AppColors as any)[scheme].background, alignItems: 'center', justifyContent: 'center' }]}>
      <Text style={{ color: (AppColors as any)[scheme].muted }}>Planes (asesor) - placeholder. Implementa CRUD y subida a bucket planes-imagenes aquí.</Text>
    </View>
  );
}
