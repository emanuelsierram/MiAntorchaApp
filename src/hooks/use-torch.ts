import { useCallback, useEffect, useState } from 'react';
import type { Client } from '@stomp/stompjs';

import { SessionService } from '@/src/services/session.service';
import { TorchService } from '@/src/services/torch.service';
import type { TorchLevel, TorchState } from '@/src/types/torch';

export function useTorch() {
  const [torch, setTorch] = useState<TorchState | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [levelUpNotice, setLevelUpNotice] = useState<TorchLevel | null>(null);

  useEffect(() => {
    if (__DEV__) {
      console.info('[useTorch] Hook de antorcha montado.');
    }

    let isMounted = true;
    let hasSession = false;
    let activeToken: string | null = null;
    let connectionAttempt = 0;
    let client: Client | null = null;
    let updateVersion = 0;
    let latestLoad = 0;
    let currentLevel: TorchLevel | null = null;

    const deactivateClient = (): Promise<void> => {
      const activeClient = client;
      client = null;
      activeToken = null;
      return activeClient ? activeClient.deactivate() : Promise.resolve();
    };

    const unsubscribeFromTokenClearing = SessionService.onTokenClearing(async () => {
      hasSession = false;
      connectionAttempt += 1;
      latestLoad += 1;
      setTorch(null);
      setErrorMessage(null);
      setLevelUpNotice(null);
      currentLevel = null;
      return deactivateClient();
    });

    const reportError = (error: unknown) => {
      if (!isMounted || !hasSession) return;
      const message = error instanceof Error
        ? error.message
        : 'No se pudo cargar el estado de la antorcha.';
      console.error('[TorchService] Error de antorcha:', error);
      setErrorMessage(message);
    };

    const reportConnectionLost = (error: Error) => {
      if (!isMounted || !hasSession) return;
      if (__DEV__) {
        console.info('[TorchService] Conexión de antorcha interrumpida:', error.message);
      }
    };

    const updateTorch = (nextTorch: TorchState, notifyLevelUp = false) => {
      if (!isMounted || !hasSession) {
        if (__DEV__) {
          console.warn('[useTorch] Se ignoró una actualización de antorcha fuera de una sesión activa.');
        }
        return;
      }
      if (notifyLevelUp && currentLevel !== null && nextTorch.nivel > currentLevel) {
        setLevelUpNotice(nextTorch.nivel);
      }
      currentLevel = nextTorch.nivel;
      if (__DEV__) {
        console.info('[useTorch] Aplicando nivel de antorcha:', nextTorch.nivel);
      }
      updateVersion += 1;
      setTorch(nextTorch);
      setErrorMessage(null);
    };

    const loadTorch = async () => {
      if (!isMounted || !hasSession) return;
      const requestId = ++latestLoad;
      const versionAtStart = updateVersion;
      try {
        const currentTorch = await TorchService.getCurrent();
        if (requestId === latestLoad && versionAtStart === updateVersion) {
          updateTorch(currentTorch);
        }
      } catch (error) {
        if (requestId === latestLoad && versionAtStart === updateVersion) {
          reportError(error);
        }
      }
    };

    const connect = async (savedToken?: string) => {
      const attempt = ++connectionAttempt;
      const token = savedToken ?? await SessionService.getToken();

      if (!isMounted || attempt !== connectionAttempt) return;
      if (!token) {
        if (__DEV__) {
          console.warn('[useTorch] No hay token guardado; no se puede conectar al WebSocket.');
        }
        setErrorMessage('No hay una sesión autenticada para conectar con la antorcha.');
        return;
      }
      if (client && activeToken === token) return;
      if (client) {
        await deactivateClient();
        if (!isMounted || attempt !== connectionAttempt) return;
      }

      hasSession = true;
      activeToken = token;
      client = TorchService.createSocketClient(token, {
        onConnected: () => {
          if (isMounted && hasSession) {
            setErrorMessage(null);
            void loadTorch();
          }
        },
        onConnectionLost: reportConnectionLost,
        onUpdate: (nextTorch) => updateTorch(nextTorch, true),
        onError: reportError,
      });

      if (__DEV__) {
        console.info('[useTorch] Activando conexión WebSocket de antorcha.');
      }
      client.activate();
    };

    const unsubscribeFromTokenSaved = SessionService.onTokenSaved((token) => {
      void connect(token).catch(reportError);
    });

    void connect().catch(reportError);

    return () => {
      unsubscribeFromTokenClearing();
      unsubscribeFromTokenSaved();
      isMounted = false;
      hasSession = false;
      connectionAttempt += 1;
      latestLoad += 1;
      void deactivateClient().catch((error: unknown) => {
        console.error('[TorchService] Error al cerrar la conexión de antorcha:', error);
      });
    };
  }, []);

  const dismissError = useCallback(() => setErrorMessage(null), []);
  const dismissLevelUpNotice = useCallback(() => setLevelUpNotice(null), []);

  return { torch, errorMessage, dismissError, levelUpNotice, dismissLevelUpNotice };
}
