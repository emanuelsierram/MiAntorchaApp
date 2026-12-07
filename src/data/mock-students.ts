export type Student = {
  id: string;
  nombre: string;
  apellido: string;
  edad: string;
  telefono: string;
  direccion: string;
  fechaInicio: string;
};

export type StudyLesson = {
  id: number;
  contadorSemana: number;
  idEstudioBiblico: number;
  fechaEstudio: string;
  observacion: string;
  idActividad: number;
};

export const mockStudents: Student[] = [
  {
    id: '1',
    nombre: 'María',
    apellido: 'González',
    edad: '28 años',
    telefono: '555 123 4567',
    direccion: 'Colonia Centro',
    fechaInicio: '10/01/2026',
  },
  {
    id: '2',
    nombre: 'José',
    apellido: 'Ramírez',
    edad: '34 años',
    telefono: '555 987 6543',
    direccion: 'Colonia San Pedro',
    fechaInicio: '03/02/2026',
  },
  {
    id: '3',
    nombre: 'Ana',
    apellido: 'López',
    edad: '22 años',
    telefono: '555 321 0987',
    direccion: 'Colonia Las Flores',
    fechaInicio: '15/03/2026',
  },
];

export const mockStudyLessons: StudyLesson[] = [
  {
    id: 1,
    contadorSemana: 1,
    idEstudioBiblico: 9,
    fechaEstudio: '2026-07-17T10:00:00',
    observacion: 'Introducción al estudio bíblico',
    idActividad: 99,
  },
  {
    id: 2,
    contadorSemana: 2,
    idEstudioBiblico: 9,
    fechaEstudio: '2026-07-24T10:00:00',
    observacion: 'La importancia de la oración',
    idActividad: 99,
  },
  {
    id: 3,
    contadorSemana: 3,
    idEstudioBiblico: 9,
    fechaEstudio: '2026-07-31T10:00:00',
    observacion: 'Conociendo las Escrituras',
    idActividad: 99,
  },
];

export function getMockStudent(id: string) {
  return mockStudents.find((student) => student.id === id);
}
