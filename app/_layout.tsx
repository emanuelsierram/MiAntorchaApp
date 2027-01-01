import { Stack, useRouter, useSegments } from 'expo-router';
import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router/react-navigation';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import 'react-native-reanimated';

import { AlertProvider } from '@/src/context/alert-context';
import { MenuProvider } from '@/src/context/menu-context';
import { SettingsProvider } from '@/src/context/settings-context';
import { CustomThemeProvider } from '@/src/context/theme-context';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { SessionService } from '@/src/services/session.service';

export const unstable_settings = {
  initialRouteName: '(tabs)', 
};

function AppContent() {
  const [isReady, setIsReady] = useState(false);
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    async function checkSession() {
      try {
        const token = await SessionService.getToken();
        const loggedIn = !!token;
        
        const isPublicAuthRoute = segments[0] === 'login' || segments[0] === 'register';

        if (!loggedIn && !isPublicAuthRoute) {
          // Redirigir a login si no está autenticado
          router.replace('/login');
        } else if (loggedIn && segments[0] === 'login') {
          // Redirigir a tabs si ya está autenticado y está en login
          router.replace('/(tabs)');
        }
      } catch (e) {
        console.error("Error al validar sesión:", e);
      } finally {
        setIsReady(true);
      }
    }
    checkSession();
  }, [router, segments]);

  return (
    <>
      <Stack>
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="activity-history" options={{ headerShown: false }} />
        <Stack.Screen name="modal" options={{ presentation: 'modal', title: 'Modal' }} />
        <Stack.Screen name="configuration" options={{ headerShown: false }} />
        <Stack.Screen name="member-details" options={{ headerShown: false }} />
      </Stack>
      {!isReady && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: '#fff',
          }}>
          <ActivityIndicator size="large" color="#4A69BD" />
        </View>
      )}
    </>
  );
}

function RootLayoutContent() {
  const colorScheme = useColorScheme();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}> 
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <AlertProvider>
          <SettingsProvider>
            <MenuProvider>
              <AppContent />
            </MenuProvider>
          </SettingsProvider>
        </AlertProvider>
        <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

export default function RootLayout() {
  return (
    <CustomThemeProvider>
      <RootLayoutContent />
    </CustomThemeProvider>
  );
}