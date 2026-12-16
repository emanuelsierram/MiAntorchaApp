export interface CreateStudyRequest {
  nombrePersona: string;
  telefonoPersona: string;
  direccionPersona: string;
  edad: number;
  estado: 'en curso';
  idUsuarioAsignado: number;
  personaQueReporta: number;
  idGrupo: number | null;
  frecuencia: string;
  fechaInicializacion: string;
}

export interface StudyResponse {
  id: number;
  nombrePersona: string;
  telefonoPersona: string;
  direccionPersona: string;
  estado: string;
  leccion: number;
  idUsuarioAsignado: number | string;
  personaQueReporta: string;
  idGrupo: number | null;
  edad?: number | string | null;
  frecuencia: string | null;
  fechaInicializacion: string | null;
  fechaRegistro: string;
}

export interface Study {
  id: string;
  name: string;
  weeks: string;
  phone: string;
  address: string;
  age?: string;
  state: string;
  reporter: string;
  groupId: number | null;
  frequency: string | null;
  initializationDate: string | null;
}

export interface UpdateStudyRequest {
  nombrePersona: string;
  telefonoPersona: string;
  direccionPersona: string;
  estado: string;
  idUsuarioAsignado: string;
  personaQueReporta: string;
  idGrupo: number | null;
  frecuencia: string;
  fechaInicializacion: string;
  edad?: number;
}

export interface StudyStudentDetails {
  name: string;
  phone: string;
  address: string;
  age: string;
  frequency: string;
  initializationDate: string;
  currentLesson: string;
  totalLessons: string;
}

export interface StudyLessonRequest {
  contadorSemana: number;
  idEstudioBiblico: number;
  fechaEstudio: string;
  observacion: string;
  idActividad: number;
}

export interface UpdateStudyLessonRequest {
  contadorSemana: number;
  fechaEstudio: string;
  observacion: string;
  idActividad: number;
}

export interface StudyLessonResponse extends StudyLessonRequest {
  id: number;
}
