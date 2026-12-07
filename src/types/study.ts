export interface CreateStudyRequest {
  nombrePersona: string;
  telefonoPersona: string;
  direccionPersona: string;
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
  idUsuarioAsignado: number;
  personaQueReporta: string;
  idGrupo: number | null;
  frecuencia: string | null;
  fechaInicializacion: string | null;
  fechaRegistro: string;
}

export interface Study {
  id: string;
  name: string;
  weeks: string;
}

export interface StudyStudentDetails {
  name: string;
  phone: string;
  address: string;
  age: string;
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

export interface StudyLessonResponse extends StudyLessonRequest {
  id: number;
}
