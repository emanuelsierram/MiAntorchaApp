import { StudyDetailsTemplate } from '@/components/templates/study-details-template';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StudyLessonResponse, StudyStudentDetails } from '@/src/types/study';

function getFirstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getLessonNumber(weeks: string | undefined) {
  const match = weeks?.match(/(\d+)\s*\/\s*(\d+)/);
  return match ? match[1] : '1';
}

export default function StudyStudentDetailsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    studentId: string;
    studentName?: string;
    weeks?: string;
  }>();
  const studentId = getFirstParam(params.studentId) ?? '9';
  const studentName = getFirstParam(params.studentName);
  const weeks = getFirstParam(params.weeks);
  const [isEditing, setIsEditing] = useState(false);
  const [details, setDetails] = useState<StudyStudentDetails>(() => ({
    name: studentName ?? 'Roberto Hernández',
    phone: '3205657890',
    address: 'Calle 46 #16-15',
    age: '4',
    currentLesson: getLessonNumber(weeks),
    totalLessons: '20',
  }));
  const [lessons] = useState<StudyLessonResponse[]>([
    {
      id: 1,
      contadorSemana: 1,
      idEstudioBiblico: Number(studentId) || 9,
      fechaEstudio: '2026-07-17T10:00:00',
      observacion: 'Estudio',
      idActividad: 99,
    },
    {
      id: 2,
      contadorSemana: 2,
      idEstudioBiblico: Number(studentId) || 9,
      fechaEstudio: '2026-07-24T10:00:00',
      observacion: 'Lección nueva',
      idActividad: 99,
    },
    {
      id: 3,
      contadorSemana: 3,
      idEstudioBiblico: Number(studentId) || 9,
      fechaEstudio: '2026-07-31T10:00:00',
      observacion: 'Repaso bíblico',
      idActividad: 99,
    },
  ]);

  const updateDetail = (field: keyof StudyStudentDetails, value: string) => {
    setDetails((currentDetails) => ({ ...currentDetails, [field]: value }));
  };

  return (
    <StudyDetailsTemplate
      details={details}
      lessons={lessons}
      isEditing={isEditing}
      onBack={() => router.back()}
      onToggleEditing={() => setIsEditing((current) => !current)}
      onChangeField={updateDetail}
    />
  );
}
