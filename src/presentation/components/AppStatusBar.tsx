import React from 'react';
import { StatusBar } from 'react-native';
import { useColorScheme } from '../../../hooks/use-color-scheme';

export const AppStatusBar: React.FC = () => {
  const scheme = useColorScheme() ?? 'light';
  return (
    <StatusBar
      barStyle={scheme === 'dark' ? 'light-content' : 'dark-content'}
      backgroundColor="transparent"
      translucent
    />
  );
};
