import { Client } from '@stomp/stompjs';

import {
  isTorchLevel,
  type TorchLevel,
  type TorchLevelIcon,
  type TorchState,
} from '@/src/types/torch';
import { SessionService } from './session.service';

const API_BASE_URL = 'https://portex-2scu.onrender.com';
const API_URL = `${API_BASE_URL}/api/antorcha`;
const WEBSOCKET_URL = `${API_BASE_URL.replace(/^http/, 'ws')}/ws`;
const ANTORCHA_DESTINATION = '/user/queue/antorcha';
const TORCH_UPDATED_EVENT = 'TORCH_PROGRESS_UPDATED';
const MOCK_LEVEL_DESCRIPTIONS: Record<TorchLevel, string> = {
  0: 'Antorcha en preparación',
  1: 'Luz inicial',
  2: 'Luz en crecimiento',
  3: 'Servidor en formación',
  4: 'Servidor comprometido',
  5: 'Discípulo constante',
  6: 'Servidor dedicado',
  7: 'Evangelista en formación',
  8: 'Evangelista comprometido',
  9: 'Evangelista profesional',
  10: 'Antorcha de excelencia',
};
const MOCK_LEVEL_ICON: TorchLevelIcon = 'flame.fill';
const TORCH_LEVEL_ICONS: ReadonlySet<string> = new Set([
  'flame.fill',
  'star.fill',
  'book.fill',
  'person.fill.viewfinder',
]);

interface TorchSocketCallbacks {
  onConnected: () => void;
  onConnectionLost: (error: Error) => void;
  onUpdate: (torch: TorchState) => void;
  onError: (error: Error) => void;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTorchLevelIcon(value: unknown): value is TorchLevelIcon {
  return typeof value === 'string' && TORCH_LEVEL_ICONS.has(value);
}

function parseTorchState(payload: unknown): TorchState {
  if (!isRecord(payload)) {
    throw new Error('La respuesta de la antorcha no tiene un formato válido.');
  }

  const { id, nivel, idUsuario } = payload;
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) {
    throw new Error('La respuesta de la antorcha no contiene un ID válido.');
  }

  if (!isTorchLevel(nivel)) {
    throw new Error('La respuesta de la antorcha no contiene un nivel válido (0-10).');
  }

  if (typeof idUsuario !== 'string' || idUsuario.trim().length === 0) {
    throw new Error('La respuesta de la antorcha no contiene un usuario válido.');
  }

  const descripcionNivel = payload.descripcionNivel;
  const iconoNivel = payload.iconoNivel;
  if (
    descripcionNivel !== undefined &&
    descripcionNivel !== null &&
    (typeof descripcionNivel !== 'string' || descripcionNivel.trim().length === 0)
  ) {
    throw new Error('La respuesta de la antorcha contiene una descripción de nivel inválida.');
  }

  if (iconoNivel !== undefined && iconoNivel !== null && !isTorchLevelIcon(iconoNivel)) {
    throw new Error('La respuesta de la antorcha contiene un ícono de nivel inválido.');
  }

  const metrics = ['totalPuntos', 'porcentajeProgreso', 'puntosSiguienteNivel'] as const;
  for (const metric of metrics) {
    const value = payload[metric];
    if (value !== undefined && value !== null && (typeof value !== 'number' || !Number.isFinite(value))) {
      throw new Error(`La respuesta de la antorcha contiene un valor inválido para ${metric}.`);
    }
  }

  const mitadNivelAlcanzada = payload.mitadNivelAlcanzada;
  if (mitadNivelAlcanzada !== undefined && typeof mitadNivelAlcanzada !== 'boolean') {
    throw new Error('La respuesta de la antorcha contiene un valor inválido para mitadNivelAlcanzada.');
  }

  return {
    id,
    nivel,
    idUsuario,
    descripcionNivel: typeof descripcionNivel === 'string'
      ? descripcionNivel.trim()
      : MOCK_LEVEL_DESCRIPTIONS[nivel],
    iconoNivel: isTorchLevelIcon(iconoNivel) ? iconoNivel : MOCK_LEVEL_ICON,
    ...(typeof payload.totalPuntos === 'number' ? { totalPuntos: payload.totalPuntos } : {}),
    ...(typeof payload.porcentajeProgreso === 'number'
      ? { porcentajeProgreso: payload.porcentajeProgreso }
      : {}),
    ...(typeof payload.puntosSiguienteNivel === 'number'
      ? { puntosSiguienteNivel: payload.puntosSiguienteNivel }
      : {}),
    ...(typeof mitadNivelAlcanzada === 'boolean' ? { mitadNivelAlcanzada } : {}),
  };
}

function parseTorchNotification(body: string): TorchState | null {
  const payload: unknown = JSON.parse(body);
  if (!isRecord(payload)) {
    throw new Error('La notificación de la antorcha no tiene un formato válido.');
  }

  if (payload.event !== TORCH_UPDATED_EVENT) {
    return null;
  }

  return parseTorchState(payload.data);
}

function getNotificationEventName(body: string): string {
  try {
    const payload: unknown = JSON.parse(body);
    return isRecord(payload) && typeof payload.event === 'string'
      ? payload.event
      : 'evento ausente';
  } catch {
    return 'JSON inválido';
  }
}

async function getRequiredAuthHeaders(): Promise<HeadersInit> {
  const token = await SessionService.getToken();
  if (!token) {
    throw new Error('No hay una sesión autenticada para consultar la antorcha.');
  }

  return SessionService.getAuthHeaders();
}

async function getCurrent(): Promise<TorchState> {
  const headers = await getRequiredAuthHeaders();
  const response = await fetch(API_URL, { headers });

  if (!response.ok) {
    const message = (await response.text()).trim();
    throw new Error(message || 'No se pudo consultar el estado de la antorcha.');
  }

  console.log('[TorchService] TorchService.getCurrent response:', await response.clone().text()); // Log the response for debugging

  return parseTorchState(await response.json());
}

function createSocketClient(token: string, callbacks: TorchSocketCallbacks): Client {
  const bearerToken = token.startsWith('Bearer ') ? token : `Bearer ${token}`;
  let client: Client;

  client = new Client({
    brokerURL: WEBSOCKET_URL,
    connectHeaders: {
      Authorization: bearerToken,
    },
    reconnectDelay: 5000,
    onConnect: () => {
      if (__DEV__) {
        console.info('[TorchService] Conexión STOMP confirmada.');
      }
      try {
        client.subscribe(ANTORCHA_DESTINATION, (message) => {
          try {
            if (__DEV__) {
              console.info('[TorchService] Mensaje STOMP recibido:', {
                destination: message.headers.destination ?? ANTORCHA_DESTINATION,
                event: getNotificationEventName(message.body),
              });
            }
            const torch = parseTorchNotification(message.body);
            if (torch) {
              if (__DEV__) {
                console.info('[TorchService] Notificación de antorcha recibida:', { nivel: torch.nivel });
              }
              callbacks.onUpdate(torch);
            }
          } catch (error) {
            callbacks.onError(
              error instanceof Error
                ? error
                : new Error('No se pudo procesar la notificación de la antorcha.'),
            );
          }
        });
        if (__DEV__) {
          console.info(`[TorchService] Suscrito a ${ANTORCHA_DESTINATION}`);
        }
        callbacks.onConnected();
      } catch (error) {
        callbacks.onError(
          error instanceof Error ? error : new Error('No se pudo suscribir a la antorcha.'),
        );
      }
    },
    onStompError: (frame) => {
      callbacks.onError(
        new Error(frame.headers.message || frame.body || 'El servidor rechazó la conexión de antorcha.'),
      );
    },
    onWebSocketClose: () => {
      callbacks.onConnectionLost(
        new Error('Se perdió la conexión en tiempo real de la antorcha. Reintentando...'),
      );
    },
    onWebSocketError: () => {
      callbacks.onConnectionLost(
        new Error('No se pudo conectar al servicio en tiempo real de la antorcha.'),
      );
    },
  });

  return client;
}

export const TorchService = {
  getCurrent,
  createSocketClient,
};
