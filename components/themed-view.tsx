import { View, type ViewProps } from 'react-native';

import { useThemeColor } from '../hooks/use-theme-color';
import { useColorScheme } from '../hooks/use-color-scheme';
import { AppColors } from '../src/presentation/styles/colors';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  const theme = useColorScheme() ?? 'light';
  const defaultBackground = (AppColors as any)[theme].background;
  const backgroundColor = useThemeColor({ light: lightColor ?? defaultBackground, dark: darkColor ?? defaultBackground }, 'background');

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
