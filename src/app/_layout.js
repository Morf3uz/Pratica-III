import { Stack } from 'expo-router';
import { onAuthStateChanged } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ActivityIndicator, PaperProvider } from 'react-native-paper';
import { auth } from '../config/firebase-init';

export default function Layout() {
  const [logado, setLogado] = useState(false);
  const [carregando, setCarregando] = useState(true);

  useEffect(
    () =>
      onAuthStateChanged(auth, (usuario) => {
        setLogado(!!usuario?.emailVerified);
        setCarregando(false);
      }),
    [],
  );

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <PaperProvider>
        {carregando ? (
          <ActivityIndicator style={{ flex: 1 }} size="large" />
        ) : (
          <Stack>
            <Stack.Protected guard={logado} redirectTo="login">
              <Stack.Screen name="(drawer)" options={{ headerShown: false }} />
            </Stack.Protected>
            <Stack.Protected guard={!logado} redirectTo="(drawer)">
              <Stack.Screen name="login" options={{ title: 'Entrar' }} />
              <Stack.Screen name="cadastro" options={{ title: 'Criar conta' }} />
              <Stack.Screen name="recuperar-senha" options={{ title: 'Recuperar senha' }} />
            </Stack.Protected>
          </Stack>
        )}
      </PaperProvider>
    </GestureHandlerRootView>
  );
}
