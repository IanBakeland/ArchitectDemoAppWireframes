import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { AppStateProvider } from '@/state/app-state';
import { colors } from '@/theme';

const theme = { ...DarkTheme, colors: { ...DarkTheme.colors, background: colors.bg, card: colors.bg, primary: colors.accent } };

export default function RootLayout() {
  return (
    <ThemeProvider value={theme}>
      <AppStateProvider>
        <StatusBar style="light" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
          <Stack.Screen name="index" />
          {/* the wireframe moves down from the cloud into the list (arrow down / arrow up) */}
          <Stack.Screen name="materials/index" options={{ animation: 'slide_from_bottom' }} />
          <Stack.Screen name="materials/[id]" />
          <Stack.Screen name="stand/[stand]" />
        </Stack>
      </AppStateProvider>
    </ThemeProvider>
  );
}
