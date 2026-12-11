import { StudyDetailsTemplate } from '@/components/templates/study-details-template';
import { useAlert } from '@/src/context/alert-context';
import { EstudiosBiblicosService } from '@/src/services/estudios-biblicos.service';
import { SessionService } from '@/src/services/session.service';
import { StudyLessonResponse, StudyStudentDetails, UpdateStudyRequest } from '@/src/types/study';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';

interface UpdateToast {
  title: string;
  text: string;
  isError: boolean;
}

function getFirstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getLessonNumber(weeks: string | undefined) {
  const match = weeks?.match(/(\d+)\s*\/\s*(\d+)/);
  return match ? match[1] : '1';
}

export default function StudyStudentDetailsScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const [updateToast, setUpdateToast] = useState<UpdateToast | null>(null);
  const params = useLocalSearchParams<{
    studentId: string;
    studentName?: string;
    weeks?: string;
    phone?: string;
    address?: string;
    age?: string;
    studyState?: string;
    reporter?: string;
    groupId?: string;
    frequency?: string;
    initializationDate?: string;
  }>();
  const studentId = getFirstParam(params.studentId) ?? '';
  const studentName = getFirstParam(params.studentName);
  const weeks = getFirstParam(params.weeks);
  const phone = getFirstParam(params.phone);
  const address = getFirstParam(params.address);
  const age = getFirstParam(params.age);
  const studyState = getFirstParam(params.studyState);
  const reporter = getFirstParam(params.reporter);
  const groupId = getFirstParam(params.groupId);
  const frequency = getFirstParam(params.frequency);
  const initializationDate = getFirstParam(params.initializationDate);
  const [isEditing, setIsEditing] = useState(false);
  const [details, setDetails] = useState<StudyStudentDetails>(() => ({
    name: studentName ?? 'Roberto Hernández',
    phone: phone ?? '',
    address: address ?? '',
    age: age ?? '',
    frequency: frequency ?? '',
    initializationDate: initializationDate ?? '',
    currentLesson: getLessonNumber(weeks),
    totalLessons: '20',
  }));
  const originalDetails = useRef(details);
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

  const handleUpdateStudy = async () => {
    try {
      if (!details.name.trim() || !details.phone.trim() || !details.address.trim()) {
        throw new Error('Completa el nombre, teléfono y dirección antes de actualizar.');
      }

      if (!studyState || !reporter || groupId === undefined || groupId === '') {
        throw new Error('Faltan datos del estudio necesarios para actualizarlo. Vuelve al listado e inténtalo de nuevo.');
      }

      const assignedUserId = await SessionService.getUserId();
      console.info('[StudyStudentDetailsScreen] Identificador del miembro autenticado:', assignedUserId);
      if (!assignedUserId) {
        throw new Error('No se encontró el identificador del miembro autenticado. Inicia sesión nuevamente e inténtalo.');
      }

      const frequencyValue = details.frequency.trim();
      const initializationDateValue = details.initializationDate.trim();
      if (!frequencyValue || !initializationDateValue) {
        throw new Error('Completa la frecuencia y la fecha de realización antes de actualizar.');
      }

      const parsedGroupId = groupId === 'null' ? null : Number(groupId);
      if (parsedGroupId !== null && !Number.isInteger(parsedGroupId)) {
        throw new Error('El grupo del estudio no tiene un identificador válido.');
      }

      const ageValue = details.age.trim();
      const parsedAge = ageValue ? Number(ageValue) : undefined;
      if (parsedAge !== undefined && (!Number.isFinite(parsedAge) || parsedAge < 0)) {
        throw new Error('La edad debe ser un número válido.');
      }

      const updateRequest: UpdateStudyRequest = {
        nombrePersona: details.name.trim(),
        telefonoPersona: details.phone.trim(),
        direccionPersona: details.address.trim(),
        estado: studyState,
        idUsuarioAsignado: assignedUserId,
        personaQueReporta: reporter,
        idGrupo: parsedGroupId,
        frecuencia: frequencyValue,
        fechaInicializacion: initializationDateValue,
        ...(parsedAge === undefined ? {} : { edad: parsedAge }),
      };

      await EstudiosBiblicosService.update(studentId, updateRequest);

      const savedDetails = {
        ...details,
        name: details.name.trim(),
        phone: details.phone.trim(),
        address: details.address.trim(),
        age: ageValue,
        frequency: frequencyValue,
        initializationDate: initializationDateValue,
      };
      originalDetails.current = savedDetails;
      setDetails(savedDetails);
      setIsEditing(false);
      setUpdateToast({
        title: 'Estudio actualizado',
        text: 'La información del estudiante se actualizó correctamente.',
        isError: false,
      });
    } catch (error) {
      console.error('Error al actualizar la información del estudio bíblico:', error);
      setUpdateToast({
        title: 'No se pudo actualizar el estudio',
        text: error instanceof Error ? error.message : 'Intenta nuevamente.',
        isError: true,
      });
    }
  };

  const handleEditAction = () => {
    if (!isEditing) {
      setIsEditing(true);
      return;
    }

    const changed = (Object.keys(details) as (keyof StudyStudentDetails)[]).some(
      (field) => details[field].trim() !== originalDetails.current[field].trim(),
    );
    if (!changed) {
      setIsEditing(false);
      return;
    }

    showAlert({
      title: 'Confirmar actualización',
      text: '¿Deseas guardar los cambios realizados en la información del estudiante?',
      confirmText: 'Actualizar',
      cancelText: 'Cancelar',
      onConfirm: handleUpdateStudy,
    });
  };

  const dismissToast = useCallback(() => setUpdateToast(null), []);

  return (
    <StudyDetailsTemplate
      details={details}
      lessons={lessons}
      isEditing={isEditing}
      notification={updateToast ? {
        title: updateToast.title,
        message: updateToast.text,
        variant: updateToast.isError ? 'error' : 'success',
        onDismiss: dismissToast,
      } : null}
      onBack={() => router.back()}
      onToggleEditing={handleEditAction}
      onChangeField={updateDetail}
    />
  );
}
