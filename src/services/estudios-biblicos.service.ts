import {
  CreateStudyRequest,
  Study,
  StudyLessonRequest,
  StudyLessonResponse,
  StudyResponse,
  UpdateStudyRequest,
  UpdateStudyLessonRequest,
} from '@/src/types/study';
import { SessionService } from './session.service';

const API_URL = 'https://portex-2scu.onrender.com/api/estudios-biblicos';
let currentStudiesCache: { userId: string; studies: Study[] } | null = null;
let currentStudiesCacheRevision = 0;
let latestCurrentStudiesRequestId = 0;

function invalidateCurrentStudiesCache() {
  currentStudiesCache = null;
  currentStudiesCacheRevision += 1;
}

SessionService.onTokenClearing(invalidateCurrentStudiesCache);
SessionService.onTokenSaved(invalidateCurrentStudiesCache);

function getErrorMessage(response: Response, fallback: string) {
  return response.text().then((message) => message.trim() || fallback);
}

async function getRequiredAuthHeaders(): Promise<HeadersInit> {
  const token = await SessionService.getToken();
  if (!token) {
    throw new Error('No hay una sesión autenticada para consultar estudios bíblicos.');
  }

  const headers = await SessionService.getAuthHeaders();
  const authorization = new Headers(headers).get('Authorization');
  console.info(
    '[EstudiosBiblicosService] Token utilizado:',
    typeof authorization === 'string' ? `${authorization.length}:${authorization.slice(-8)}` : 'ausente',
  );

  return headers;
}

function toStudy(study: StudyResponse): Study {
  return {
    id: String(study.id),
    name: study.nombrePersona,
    weeks: `Semana ${study.leccion}/20`,
    phone: study.telefonoPersona,
    address: study.direccionPersona,
    age: study.edad == null ? undefined : String(study.edad),
    state: study.estado,
    reporter: study.personaQueReporta,
    groupId: study.idGrupo,
    frequency: study.frecuencia,
    initializationDate: study.fechaInicializacion,
  };
}

function extractStudyList(payload: unknown): StudyResponse[] {
  if (Array.isArray(payload)) {
    return payload as StudyResponse[];
  }

  if (
    payload &&
    typeof payload === 'object' &&
    'data' in payload &&
    Array.isArray(payload.data)
  ) {
    return payload.data as StudyResponse[];
  }

  throw new Error('La respuesta de estudios bíblicos no tiene un formato válido.');
}

function extractStudyId(payload: unknown): string | null {
  if (typeof payload === 'number') {
    return Number.isSafeInteger(payload) && payload > 0 ? String(payload) : null;
  }

  if (typeof payload === 'string') {
    const parsedId = Number(payload);
    return /^\d+$/.test(payload) && Number.isSafeInteger(parsedId) && parsedId > 0
      ? payload
      : null;
  }

  if (typeof payload !== 'object' || payload === null) {
    return null;
  }

  const record = payload as Record<string, unknown>;
  if ('valor' in record) {
    const id = extractStudyId(record.valor);
    if (id) return id;
  }

  if ('id' in record) {
    const id = extractStudyId(record.id);
    if (id) return id;
  }

  return 'data' in record ? extractStudyId(record.data) : null;
}

function isStudyLessonResponse(value: unknown): value is StudyLessonResponse {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const lesson = value as Record<string, unknown>;
  return (
    typeof lesson.id === 'number' &&
    Number.isSafeInteger(lesson.id) &&
    typeof lesson.contadorSemana === 'number' &&
    Number.isSafeInteger(lesson.contadorSemana) &&
    typeof lesson.idEstudioBiblico === 'number' &&
    Number.isSafeInteger(lesson.idEstudioBiblico) &&
    typeof lesson.fechaEstudio === 'string' &&
    !Number.isNaN(Date.parse(lesson.fechaEstudio)) &&
    typeof lesson.observacion === 'string' &&
    typeof lesson.idActividad === 'number' &&
    Number.isSafeInteger(lesson.idActividad)
  );
}

function extractStudyLessons(payload: unknown): StudyLessonResponse[] {
  if (!Array.isArray(payload) || !payload.every(isStudyLessonResponse)) {
    throw new Error('La respuesta de lecciones no tiene un formato válido.');
  }

  return payload;
}

export const EstudiosBiblicosService = {
  getCachedCurrent: (userId: string): Study[] | null =>
    currentStudiesCache?.userId === userId
      ? currentStudiesCache.studies.map((study) => ({ ...study }))
      : null,

  getCurrent: async (userId: string, forceRefresh = false): Promise<Study[]> => {
    const cachedStudies = currentStudiesCache;
    if (!forceRefresh && cachedStudies?.userId === userId) {
      return cachedStudies.studies.map((study) => ({ ...study }));
    }

    const cacheRevision = currentStudiesCacheRevision;
    const requestId = ++latestCurrentStudiesRequestId;
    const headers = await getRequiredAuthHeaders();
    console.info('[EstudiosBiblicosService] Consultando estudios actuales para el usuario:', encodeURIComponent(userId));
    const response = await fetch(`${API_URL}/actuales/${encodeURIComponent(userId)}`, {
      headers,
    });

    console.info('[EstudiosBiblicosService] Respuesta de la API:', response.status, response.statusText);

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudieron consultar los estudios bíblicos.'));
    }

    const studies = extractStudyList(await response.json());
    const currentStudies = studies.map(toStudy);
    if (
      cacheRevision === currentStudiesCacheRevision &&
      requestId === latestCurrentStudiesRequestId
    ) {
      currentStudiesCache = { userId, studies: currentStudies };
    }
    return currentStudies.map((study) => ({ ...study }));
  },

  create: async (study: CreateStudyRequest): Promise<string | null> => {
    const headers = await getRequiredAuthHeaders();
    const response = await fetch(API_URL, {
      method: 'POST',
      headers,
      body: JSON.stringify(study),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo registrar el estudio bíblico.'));
    }

    invalidateCurrentStudiesCache();
    const locationId = response.headers.get('Location')?.match(/\/(\d+)\/?(?:\?.*)?$/)?.[1] ?? null;
    const responseBody = await response.text();
    if (!responseBody.trim()) {
      return locationId;
    }

    let payload: unknown;
    try {
      payload = JSON.parse(responseBody);
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
      console.warn('[EstudiosBiblicosService] La respuesta del alta no contiene JSON válido.');
      return locationId;
    }

    const studyId = extractStudyId(payload) ?? locationId;
    if (!studyId) {
      console.warn('[EstudiosBiblicosService] El alta fue exitosa, pero la respuesta no incluyó el ID del estudio.');
    }
    return studyId;
  },

  update: async (studyId: string, study: UpdateStudyRequest): Promise<void> => {
    if (!/^\d+$/.test(studyId)) {
      throw new Error('El estudio bíblico no tiene un identificador válido para actualizar.');
    }

    const headers = await getRequiredAuthHeaders();
    const response = await fetch(`${API_URL}/${encodeURIComponent(studyId)}`, {
      method: 'PUT',
      headers,
      body: JSON.stringify(study),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo actualizar el estudio bíblico.'));
    }

    invalidateCurrentStudiesCache();
  },

  getLessons: async (studyId: string): Promise<StudyLessonResponse[]> => {
    const parsedStudyId = Number(studyId);
    if (!/^\d+$/.test(studyId) || !Number.isSafeInteger(parsedStudyId) || parsedStudyId <= 0) {
      throw new Error('El estudio bíblico no tiene un identificador válido para consultar sus lecciones.');
    }

    const headers = await getRequiredAuthHeaders();
    const response = await fetch(`${API_URL}/${encodeURIComponent(studyId)}/lecciones`, {
      headers,
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudieron consultar las lecciones del estudio bíblico.'));
    }

    return extractStudyLessons(await response.json());
  },

  createLesson: async (lesson: StudyLessonRequest): Promise<void> => {
    const headers = await getRequiredAuthHeaders();
    const response = await fetch(`${API_URL}/lecciones`, {
      method: 'POST',
      headers,
      body: JSON.stringify(lesson),
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo registrar la lección.'));
    }

    invalidateCurrentStudiesCache();
  },

  updateLesson: async (
    studyId: string,
    lessonId: number,
    lesson: UpdateStudyLessonRequest,
  ): Promise<void> => {
    const parsedStudyId = Number(studyId);
    if (!/^\d+$/.test(studyId) || !Number.isSafeInteger(parsedStudyId) || parsedStudyId <= 0) {
      throw new Error('El estudio bíblico no tiene un identificador válido para actualizar la lección.');
    }
    if (!Number.isSafeInteger(lessonId) || lessonId <= 0) {
      throw new Error('La lección no tiene un identificador válido para actualizar.');
    }

    const headers = await getRequiredAuthHeaders();
    const response = await fetch(
      `${API_URL}/${encodeURIComponent(studyId)}/lecciones/${lessonId}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify(lesson),
      },
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo actualizar la lección.'));
    }

    invalidateCurrentStudiesCache();
  },

  deleteLesson: async (studyId: string, lessonId: number): Promise<void> => {
    const parsedStudyId = Number(studyId);
    if (!/^\d+$/.test(studyId) || !Number.isSafeInteger(parsedStudyId) || parsedStudyId <= 0) {
      throw new Error('El estudio bíblico no tiene un identificador válido para eliminar la lección.');
    }
    if (!Number.isSafeInteger(lessonId) || lessonId <= 0) {
      throw new Error('La lección no tiene un identificador válido para eliminar.');
    }

    const headers = await getRequiredAuthHeaders();
    const response = await fetch(
      `${API_URL}/${encodeURIComponent(studyId)}/lecciones/${lessonId}`,
      {
        method: 'DELETE',
        headers,
      },
    );

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo eliminar la lección.'));
    }

    invalidateCurrentStudiesCache();
  },

  remove: async (studyId: string): Promise<void> => {
    if (!studyId.trim()) {
      throw new Error('El estudio bíblico no tiene un identificador válido.');
    }

    const headers = await getRequiredAuthHeaders();
    const response = await fetch(`${API_URL}/${encodeURIComponent(studyId)}`, {
      method: 'DELETE',
      headers,
    });

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'No se pudo eliminar el estudio bíblico.'));
    }

    invalidateCurrentStudiesCache();
  },
};
