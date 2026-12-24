import { AddLessonFormData } from '@/components/organisms/estudio/add-lesson-modal';
import { StudyDetailsTemplate } from '@/components/templates/estudio/study-details-template';
import { useAlert } from '@/src/context/alert-context';
import { EstudiosBiblicosService } from '@/src/services/estudios-biblicos.service';
import { SessionService } from '@/src/services/session.service';
import {
  StudyLessonRequest,
  StudyLessonResponse,
  StudyStudentDetails,
  UpdateStudyLessonRequest,
  UpdateStudyRequest,
} from '@/src/types/study';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

interface UpdateToast {
  title: string;
  text: string;
  isError: boolean;
}

const LESSON_ACTIVITY_ID = 99;

function getFirstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function getLessonNumber(weeks: string | undefined) {
  const match = weeks?.match(/(\d+)\s*\/\s*(\d+)/);
  return match ? match[1] : '1';
}

function formatDateForRequest(date: Date, originalDateTime?: string) {
  const pad = (value: number) => String(value).padStart(2, '0');
  const time = originalDateTime?.match(/T(\d{2}:\d{2}:\d{2})/)?.[1] ?? '00:00:00';
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${time}`;
}

export default function StudyStudentDetailsScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const [updateToast, setUpdateToast] = useState<UpdateToast | null>(null);
  const [isUpdatingStudy, setIsUpdatingStudy] = useState(false);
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
  const [lessons, setLessons] = useState<StudyLessonResponse[]>([]);
  const [isLoadingLessons, setIsLoadingLessons] = useState(true);
  const [hasLoadedLessons, setHasLoadedLessons] = useState(false);
  const [lessonLoadError, setLessonLoadError] = useState<string | null>(null);
  const [isLessonModalVisible, setIsLessonModalVisible] = useState(false);
  const [lessonToEdit, setLessonToEdit] = useState<StudyLessonResponse | null>(null);
  const [isSubmittingLesson, setIsSubmittingLesson] = useState(false);
  const [lessonSubmitError, setLessonSubmitError] = useState<string | null>(null);

  const loadLessons = useCallback(async () => {
    setIsLoadingLessons(true);
    setLessonLoadError(null);
    try {
      const fetchedLessons = await EstudiosBiblicosService.getLessons(studentId);
      setLessons(fetchedLessons);
      setHasLoadedLessons(true);
    } catch (error) {
      console.error('Error al consultar las lecciones del estudio bíblico:', error);
      setHasLoadedLessons(false);
      setLessonLoadError(error instanceof Error ? error.message : 'Intenta nuevamente.');
    } finally {
      setIsLoadingLessons(false);
    }
  }, [studentId]);

  useEffect(() => {
    let isCurrent = true;
    EstudiosBiblicosService.getLessons(studentId)
      .then((fetchedLessons) => {
        if (!isCurrent) return;
        setLessons(fetchedLessons);
        setHasLoadedLessons(true);
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        console.error('Error al consultar las lecciones del estudio bíblico:', error);
        setHasLoadedLessons(false);
        setLessonLoadError(error instanceof Error ? error.message : 'Intenta nuevamente.');
      })
      .finally(() => {
        if (isCurrent) setIsLoadingLessons(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [studentId]);

  const nextLessonNumber = lessons.reduce(
    (maxLesson, lesson) => Math.max(maxLesson, lesson.contadorSemana),
    0,
  ) + 1;

  const updateDetail = (field: keyof StudyStudentDetails, value: string) => {
    setDetails((currentDetails) => ({ ...currentDetails, [field]: value }));
  };

  const handleUpdateStudy = async () => {
    setIsUpdatingStudy(true);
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
    } finally {
      setIsUpdatingStudy(false);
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

  const handleSaveLesson = async ({ date, observation }: AddLessonFormData) => {
    setLessonSubmitError(null);
    const studyId = Number(studentId);
    if (!Number.isSafeInteger(studyId) || studyId <= 0) {
      setLessonSubmitError('El estudio bíblico no tiene un identificador válido.');
      setUpdateToast({
        title: lessonToEdit ? 'No se pudo actualizar la lección' : 'No se pudo registrar la lección',
        text: 'El estudio bíblico no tiene un identificador válido.',
        isError: true,
      });
      return false;
    }

    try {
      if (lessonToEdit) {
        const lessonRequest: UpdateStudyLessonRequest = {
          contadorSemana: lessonToEdit.contadorSemana,
          fechaEstudio: formatDateForRequest(date, lessonToEdit.fechaEstudio),
          observacion: observation.trim(),
          idActividad: lessonToEdit.idActividad,
        };

        const hasChanges = (
          lessonRequest.contadorSemana !== lessonToEdit.contadorSemana
          || lessonRequest.fechaEstudio !== lessonToEdit.fechaEstudio
          || lessonRequest.observacion !== lessonToEdit.observacion
          || lessonRequest.idActividad !== lessonToEdit.idActividad
        );
        if (!hasChanges) return true;

        setIsSubmittingLesson(true);
        await EstudiosBiblicosService.updateLesson(studentId, lessonToEdit.id, lessonRequest);
        setLessons((currentLessons) => currentLessons.map((lesson) => (
          lesson.id === lessonToEdit.id
            ? { ...lesson, ...lessonRequest }
            : lesson
        )));
        setUpdateToast({
          title: 'Lección actualizada',
          text: 'La lección se actualizó correctamente.',
          isError: false,
        });
      } else {
        const lessonRequest: StudyLessonRequest = {
          contadorSemana: nextLessonNumber,
          idEstudioBiblico: studyId,
          fechaEstudio: formatDateForRequest(date),
          observacion: observation.trim(),
          idActividad: LESSON_ACTIVITY_ID,
        };
        setIsSubmittingLesson(true);
        await EstudiosBiblicosService.createLesson(lessonRequest);
        setLessons((currentLessons) => [
          ...currentLessons,
          { ...lessonRequest, id: -Date.now() },
        ]);
        setDetails((currentDetails) => ({
          ...currentDetails,
          currentLesson: String(lessonRequest.contadorSemana),
        }));
        setUpdateToast({
          title: 'Lección registrada',
          text: 'La lección se agregó correctamente.',
          isError: false,
        });
      }
      await loadLessons();
      return true;
    } catch (error) {
      console.error(
        lessonToEdit
          ? 'Error al actualizar la lección del estudio bíblico:'
          : 'Error al registrar la lección del estudio bíblico:',
        error,
      );
      const message = error instanceof Error ? error.message : 'Intenta nuevamente.';
      setLessonSubmitError(message);
      setUpdateToast({
        title: lessonToEdit ? 'No se pudo actualizar la lección' : 'No se pudo registrar la lección',
        text: message,
        isError: true,
      });
      return false;
    } finally {
      setIsSubmittingLesson(false);
    }
  };

  const handleDeleteLesson = async () => {
    if (!lessonToEdit) return false;
    setLessonSubmitError(null);
    setIsSubmittingLesson(true);
    try {
      await EstudiosBiblicosService.deleteLesson(studentId, lessonToEdit.id);
      const remainingLessons = lessons.filter((lesson) => lesson.id !== lessonToEdit.id);
      setLessons(remainingLessons);
      setDetails((currentDetails) => ({
        ...currentDetails,
        currentLesson: String(remainingLessons.reduce(
          (maxLesson, lesson) => Math.max(maxLesson, lesson.contadorSemana),
          0,
        )),
      }));
      setUpdateToast({
        title: 'Lección eliminada',
        text: 'La lección se eliminó correctamente.',
        isError: false,
      });
      await loadLessons();
      return true;
    } catch (error) {
      console.error('Error al eliminar la lección del estudio bíblico:', error);
      const message = error instanceof Error ? error.message : 'Intenta nuevamente.';
      setLessonSubmitError(message);
      setUpdateToast({
        title: 'No se pudo eliminar la lección',
        text: message,
        isError: true,
      });
      return false;
    } finally {
      setIsSubmittingLesson(false);
    }
  };

  const dismissToast = useCallback(() => setUpdateToast(null), []);

  return (
    <StudyDetailsTemplate
      details={details}
      lessons={lessons}
      isLoadingLessons={isLoadingLessons}
      lessonLoadError={lessonLoadError}
      canRegisterLesson={hasLoadedLessons && !isSubmittingLesson}
      isRegisteringLesson={isSubmittingLesson}
      nextLessonNumber={nextLessonNumber}
      isEditing={isEditing}
      isLessonModalVisible={isLessonModalVisible}
      lessonToEdit={lessonToEdit}
      lessonSubmitError={lessonSubmitError}
      isUpdatingStudy={isUpdatingStudy}
      notification={updateToast ? {
        title: updateToast.title,
        message: updateToast.text,
        variant: updateToast.isError ? 'error' : 'success',
        onDismiss: dismissToast,
      } : null}
      onBack={() => router.back()}
      onToggleEditing={handleEditAction}
      onChangeField={updateDetail}
      onOpenAddLesson={() => {
        setLessonSubmitError(null);
        setLessonToEdit(null);
        setIsLessonModalVisible(true);
      }}
      onCloseLessonModal={() => {
        setLessonSubmitError(null);
        setLessonToEdit(null);
        setIsLessonModalVisible(false);
      }}
      onSelectLesson={(lesson) => {
        setLessonSubmitError(null);
        setLessonToEdit(lesson);
        setIsLessonModalVisible(true);
      }}
      onSaveLesson={handleSaveLesson}
      onDeleteLesson={handleDeleteLesson}
      onRetryLessons={loadLessons}
    />
  );
}
