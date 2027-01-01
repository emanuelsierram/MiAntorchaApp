const API_URL = 'https://portex-2scu.onrender.com/api/eventos';

export interface Evento {
  urlBanner: string;
  urlActividad: string;
  idTipoActividad: number;
  fechaRealizacion: string;
  descripcionOtro: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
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

function isHttpUrl(value: unknown): value is string {
  return typeof value === 'string' && /^https?:\/\/\S+$/i.test(value);
}

function parseEvento(value: unknown): Evento {
  if (!isRecord(value)) {
    throw new Error('La respuesta del evento no tiene un formato válido.');
  }

  const { urlBanner, urlActividad, idTipoActividad, fechaRealizacion, descripcionOtro } = value;
  if (!isHttpUrl(urlBanner)) {
    throw new Error('El evento no contiene una URL válida para el banner.');
  }
  if (!isHttpUrl(urlActividad)) {
    throw new Error('El evento no contiene una URL válida para la actividad.');
  }
  if (
    typeof idTipoActividad !== 'number' ||
    !Number.isSafeInteger(idTipoActividad) ||
    idTipoActividad < 1
  ) {
    throw new Error('El evento no contiene un tipo de actividad válido.');
  }
  if (!isValidDateOnly(fechaRealizacion)) {
    throw new Error('El evento no contiene una fecha de realización válida.');
  }
  if (descripcionOtro !== null && typeof descripcionOtro !== 'string') {
    throw new Error('La descripción del evento no tiene un formato válido.');
  }

  return { urlBanner, urlActividad, idTipoActividad, fechaRealizacion, descripcionOtro };
}

export const EventoService = {
  get: async (signal?: AbortSignal): Promise<Evento> => {
    console.info('[EventoService] Consultando evento:', API_URL);
    let response: Response;
    try {
      response = await fetch(API_URL, { signal });
    } catch (error) {
      if (!signal?.aborted) {
        console.error('[EventoService] Error de red al consultar el evento:', error);
      }
      throw error;
    }

    if (!response.ok) {
      const message = (await response.text()).trim();
      console.error('[EventoService] La API respondió con error HTTP:', response.status);
      throw new Error(message || 'No se pudo cargar el evento.');
    }

    let payload: unknown;
    try {
      payload = await response.json();
    } catch (error) {
      console.error('[EventoService] La API devolvió una respuesta JSON inválida:', error);
      throw new Error('La respuesta del evento no es un JSON válido.');
    }

    return parseEvento(payload);
  },
};
