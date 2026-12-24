import type { ActivityType } from '@/src/constants/activities';
import { SessionService } from '@/src/services/session.service';

const API_URL = 'https://portex-2scu.onrender.com/api/actividades/tipos';
const ACTIVITIES_API_URL = 'https://portex-2scu.onrender.com/api/actividades';

export interface CreateActivityRequest {
  idTipoActividad: number;
  descripcionOtro: string | null;
  fechaRealizacion: string;
  informarObra: boolean;
  observaciones: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseActivityType(value: unknown): ActivityType {
  if (!isRecord(value)) {
    throw new Error('Un tipo de actividad recibido no tiene un formato válido.');
  }

  const { id, codigo, nombre, puntos, activo, imgIcon } = value;
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) {
    throw new Error('Un tipo de actividad no tiene un identificador válido.');
  }
  if (typeof codigo !== 'string' || codigo.trim().length === 0) {
    throw new Error('Un tipo de actividad no tiene un código válido.');
  }
  if (typeof nombre !== 'string' || nombre.trim().length === 0) {
    throw new Error('Un tipo de actividad no tiene un nombre válido.');
  }
  if (typeof puntos !== 'number' || !Number.isFinite(puntos)) {
    throw new Error(`El tipo de actividad "${codigo}" no tiene puntos válidos.`);
  }
  if (typeof activo !== 'boolean') {
    throw new Error(`El tipo de actividad "${codigo}" no tiene un estado válido.`);
  }
  if (imgIcon !== undefined && imgIcon !== null && typeof imgIcon !== 'string') {
    throw new Error(`El icono del tipo de actividad "${codigo}" no tiene una URL válida.`);
  }

  return {
    id,
    codigo,
    nombre,
    puntos,
    activo,
    ...(typeof imgIcon === 'string' ? { imgIcon } : {}),
  };
}

async function getRequiredAuthHeaders(): Promise<HeadersInit> {
  const token = await SessionService.getToken();
  if (!token) {
    throw new Error('No hay una sesión autenticada para acceder a las actividades.');
  }

  return SessionService.getAuthHeaders();
}

function parseCreatedActivityId(value: unknown): number {
  if (!isRecord(value) || typeof value.valor !== 'number' ||
    !Number.isSafeInteger(value.valor) || value.valor < 1) {
    throw new Error('La respuesta del registro no contiene un identificador de actividad válido.');
  }

  return value.valor;
}

export const ActividadesService = {
  getTypes: async (signal?: AbortSignal): Promise<ActivityType[]> => {
    const requestStartedAt = Date.now();
    console.info('[ActividadesService] Consultando tipos de actividad:', API_URL);
    const headers = await getRequiredAuthHeaders();
    let response: Response;
    try {
      response = await fetch(API_URL, { headers, signal });
    } catch (error) {
      if (signal?.aborted) {
        console.info('[ActividadesService] Consulta de tipos cancelada.');
      } else {
        console.error('[ActividadesService] Error de red al consultar tipos de actividad:', error);
      }
      throw error;
    }

    console.info('[ActividadesService] Respuesta recibida:', {
      status: response.status,
      statusText: response.statusText,
      durationMs: Date.now() - requestStartedAt,
    });

    if (!response.ok) {
      const message = (await response.text()).trim();
      console.error('[ActividadesService] La API respondió con error HTTP:', response.status);
      throw new Error(message || 'No se pudieron cargar los tipos de actividad.');
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) {
      console.error('[ActividadesService] La respuesta no contiene una lista de tipos.');
      throw new Error('La respuesta de tipos de actividad no tiene un formato válido.');
    }

    const activityTypes = payload.map(parseActivityType);
    console.info('[ActividadesService] Tipos de actividad cargados:', activityTypes.length);
    return activityTypes;
  },

  create: async (activity: CreateActivityRequest): Promise<number> => {
    const requestStartedAt = Date.now();
    console.info('[ActividadesService] Registrando actividad:', ACTIVITIES_API_URL);
    const headers = await getRequiredAuthHeaders();
    let response: Response;
    try {
      response = await fetch(ACTIVITIES_API_URL, {
        method: 'POST',
        headers,
        body: JSON.stringify(activity),
      });
    } catch (error) {
      console.error('[ActividadesService] Error de red al registrar actividad:', error);
      throw error;
    }

    console.info('[ActividadesService] Respuesta del registro:', {
      status: response.status,
      statusText: response.statusText,
      durationMs: Date.now() - requestStartedAt,
    });

    if (!response.ok) {
      const message = (await response.text()).trim();
      console.error('[ActividadesService] La API respondió con error al registrar:', response.status);
      throw new Error(message || 'No se pudo registrar la actividad.');
    }

    const payload: unknown = await response.json();
    const activityId = parseCreatedActivityId(payload);
    console.info('[ActividadesService] Actividad registrada:', activityId);
    return activityId;
  },
};
