import type { ActivityHistoryItem, ActivityType } from '@/src/constants/activities';
import { SessionService } from '@/src/services/session.service';

const API_URL = 'https://portex-2scu.onrender.com/api/actividades/tipos';
const ACTIVITIES_API_URL = 'https://portex-2scu.onrender.com/api/actividades';
let myActivitiesCache: ActivityHistoryItem[] | null = null;
let activityTypesCache: ActivityType[] | null = null;
let myActivitiesCacheRevision = 0;
let latestMyActivitiesRequestId = 0;
let activityTypesCacheRevision = 0;
let latestActivityTypesRequestId = 0;

function invalidateMyActivitiesCache() {
  myActivitiesCache = null;
  myActivitiesCacheRevision += 1;
}

function invalidateActivityTypesCache() {
  activityTypesCache = null;
  activityTypesCacheRevision += 1;
}

SessionService.onTokenClearing(() => {
  invalidateMyActivitiesCache();
  invalidateActivityTypesCache();
});
SessionService.onTokenSaved(() => {
  invalidateMyActivitiesCache();
  invalidateActivityTypesCache();
});

export interface CreateActivityRequest {
  idTipoActividad: number;
  descripcionOtro: string | null;
  fechaRealizacion: string;
  informarObra: boolean;
  observaciones: string | null;
}

export interface UpdateCompletedActivityRequest extends CreateActivityRequest {
  estado: 'HECHO';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parseActivityType(value: unknown): ActivityType {
  if (!isRecord(value)) {
    throw new Error('Un tipo de actividad recibido no tiene un formato válido.');
  }

  const { id, codigo, nombre, puntos, activo } = value;
  const icono = value.icono !== undefined ? value.icono : value.imgIcon;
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
  if (icono !== undefined && icono !== null && typeof icono !== 'string') {
    throw new Error(`El icono del tipo de actividad "${codigo}" no tiene una URL válida.`);
  }

  return {
    id,
    codigo,
    nombre,
    puntos,
    activo,
    ...(icono === null || typeof icono === 'string' ? { icono } : {}),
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

function isValidDateOnly(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  return year >= 1000 &&
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day;
}

function parseActivity(value: unknown): ActivityHistoryItem {
  if (!isRecord(value)) {
    throw new Error('Una actividad recibida no tiene un formato válido.');
  }

  const {
    id,
    idUsuario,
    idTipoActividad,
    codigoTipoActividad,
    nombreTipoActividad,
    descripcionOtro,
    estado,
    fechaRealizacion,
    informarObra,
    observaciones,
  } = value;

  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id < 1) {
    throw new Error('Una actividad no tiene un identificador válido.');
  }
  if (typeof idUsuario !== 'string' || idUsuario.trim().length === 0) {
    throw new Error(`La actividad "${id}" no tiene un usuario válido.`);
  }
  if (typeof idTipoActividad !== 'number' ||
    !Number.isSafeInteger(idTipoActividad) || idTipoActividad < 1) {
    throw new Error(`La actividad "${id}" no tiene un tipo válido.`);
  }
  if (typeof codigoTipoActividad !== 'string' || codigoTipoActividad.trim().length === 0) {
    throw new Error(`La actividad "${id}" no tiene un código de tipo válido.`);
  }
  if (typeof nombreTipoActividad !== 'string' || nombreTipoActividad.trim().length === 0) {
    throw new Error(`La actividad "${id}" no tiene un nombre válido.`);
  }
  if (descripcionOtro !== null && typeof descripcionOtro !== 'string') {
    throw new Error(`La actividad "${id}" no tiene una descripción válida.`);
  }
  if (typeof estado !== 'string' || estado.trim().length === 0) {
    throw new Error(`La actividad "${id}" no tiene un estado válido.`);
  }
  if (!isValidDateOnly(fechaRealizacion)) {
    throw new Error(`La actividad "${id}" no tiene una fecha de realización válida.`);
  }
  if (typeof informarObra !== 'boolean') {
    throw new Error(`La actividad "${id}" no tiene un indicador de obra válido.`);
  }
  if (observaciones !== null && typeof observaciones !== 'string') {
    throw new Error(`La actividad "${id}" no tiene observaciones válidas.`);
  }

  return {
    id,
    idUsuario,
    idTipoActividad,
    codigoTipoActividad,
    nombreTipoActividad,
    descripcionOtro,
    estado,
    fechaRealizacion,
    informarObra,
    observaciones,
  };
}

function getActivityIdSegment(activityId: number) {
  if (!Number.isSafeInteger(activityId) || activityId < 1) {
    throw new Error('El identificador de actividad no es válido.');
  }

  return encodeURIComponent(String(activityId));
}

async function putActivityResource(
  resourcePath: string,
  payload: unknown,
  operationLabel: string,
  fallbackMessage: string,
): Promise<void> {
  const url = `${ACTIVITIES_API_URL}/${resourcePath}`;
  const requestStartedAt = Date.now();
  console.info(`[ActividadesService] ${operationLabel}:`, url);
  const headers = await getRequiredAuthHeaders();
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'PUT',
      headers,
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error(`[ActividadesService] Error de red al ${operationLabel.toLowerCase()}:`, error);
    throw error;
  }

  console.info(`[ActividadesService] Respuesta al ${operationLabel.toLowerCase()}:`, {
    status: response.status,
    statusText: response.statusText,
    durationMs: Date.now() - requestStartedAt,
  });

  if (!response.ok) {
    const message = (await response.text()).trim();
    console.error('[ActividadesService] La API respondió con error:', response.status);
    throw new Error(message || fallbackMessage);
  }

  invalidateMyActivitiesCache();
}

export const ActividadesService = {
  getCachedMine: (): ActivityHistoryItem[] | null =>
    myActivitiesCache ? [...myActivitiesCache] : null,

  getCachedTypes: (): ActivityType[] | null =>
    activityTypesCache ? activityTypesCache.map((activityType) => ({ ...activityType })) : null,

  update: async (activityId: number, activity: CreateActivityRequest): Promise<void> => {
    const idSegment = getActivityIdSegment(activityId);
    await putActivityResource(
      idSegment,
      activity,
      'Actualizando datos de actividad',
      'No se pudieron actualizar los datos de la actividad.',
    );
  },

  updateCompleted: async (
    activityId: number,
    activity: UpdateCompletedActivityRequest,
  ): Promise<void> => {
    const idSegment = getActivityIdSegment(activityId);
    await putActivityResource(
      `${idSegment}/hecha`,
      activity,
      'Actualizando actividad realizada',
      'No se pudieron actualizar los datos de la actividad realizada.',
    );
  },

  markAsDone: async (activityId: number): Promise<void> => {
    const idSegment = getActivityIdSegment(activityId);
    await putActivityResource(
      `${idSegment}/estado`,
      { estado: 'HECHO' },
      'Marcando actividad como completada',
      'No se pudo completar la actividad.',
    );
  },

  remove: async (activityId: number): Promise<void> => {
    const url = `${ACTIVITIES_API_URL}/${getActivityIdSegment(activityId)}`;
    const requestStartedAt = Date.now();
    console.info('[ActividadesService] Eliminando actividad:', url);
    const headers = await getRequiredAuthHeaders();
    let response: Response;
    try {
      response = await fetch(url, { method: 'DELETE', headers });
    } catch (error) {
      console.error('[ActividadesService] Error de red al eliminar actividad:', error);
      throw error;
    }

    console.info('[ActividadesService] Respuesta al eliminar actividad:', {
      status: response.status,
      statusText: response.statusText,
      durationMs: Date.now() - requestStartedAt,
    });

    if (!response.ok) {
      const message = (await response.text()).trim();
      console.error('[ActividadesService] La API respondió con error al eliminar actividad:', response.status);
      throw new Error(message || 'No se pudo eliminar la actividad.');
    }

    invalidateMyActivitiesCache();
  },

  getMine: async (signal?: AbortSignal): Promise<ActivityHistoryItem[]> => {
    const cacheRevision = myActivitiesCacheRevision;
    const requestId = ++latestMyActivitiesRequestId;
    const requestStartedAt = Date.now();
    console.info('[ActividadesService] Consultando actividades propias');
    const headers = await getRequiredAuthHeaders();
    let response: Response;
    try {
      response = await fetch(ACTIVITIES_API_URL, { headers, signal });
    } catch (error) {
      if (signal?.aborted) {
        console.info('[ActividadesService] Consulta de actividades cancelada.');
      } else {
        console.error('[ActividadesService] Error de red al consultar actividades:', error);
      }
      throw error;
    }

    console.info('[ActividadesService] Respuesta de actividades propias:', {
      status: response.status,
      statusText: response.statusText,
      durationMs: Date.now() - requestStartedAt,
    });

    if (!response.ok) {
      const message = (await response.text()).trim();
      console.error('[ActividadesService] La API respondió con error al consultar actividades:', response.status);
      throw new Error(message || 'No se pudieron cargar las actividades.');
    }

    const payload: unknown = await response.json();
    if (!Array.isArray(payload)) {
      console.error('[ActividadesService] La respuesta no contiene una lista de actividades.');
      throw new Error('La respuesta de actividades no tiene un formato válido.');
    }

    const activities = payload.map(parseActivity);
    if (
      cacheRevision === myActivitiesCacheRevision &&
      requestId === latestMyActivitiesRequestId
    ) {
      myActivitiesCache = activities;
    }
    console.info('[ActividadesService] Actividades propias cargadas:', activities.length);
    return activities;
  },

  getTypes: async (signal?: AbortSignal, forceRefresh = false): Promise<ActivityType[]> => {
    if (!forceRefresh && activityTypesCache !== null) {
      return activityTypesCache.map((activityType) => ({ ...activityType }));
    }

    const cacheRevision = activityTypesCacheRevision;
    const requestId = ++latestActivityTypesRequestId;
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
    if (
      cacheRevision === activityTypesCacheRevision &&
      requestId === latestActivityTypesRequestId
    ) {
      activityTypesCache = activityTypes;
    }
    console.info('[ActividadesService] Tipos de actividad cargados:', activityTypes.length);
    return activityTypes.map((activityType) => ({ ...activityType }));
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
    invalidateMyActivitiesCache();
    console.info('[ActividadesService] Actividad registrada:', activityId);
    return activityId;
  },
};
