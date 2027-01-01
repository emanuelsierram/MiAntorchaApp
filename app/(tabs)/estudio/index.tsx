// app/(tabs)/estudio/index.tsx
import { ActionCard } from '@/components/molecules/action-card';
import { EmptyState } from '@/components/molecules/estudio/empty-state';
import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import { AddStudyForm, StudyFormData } from '@/components/organisms/estudio/add-study-form';
import { StudyStudent, StudyStudentsCarousel } from '@/components/organisms/estudio/study-students-carousel';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { Colors } from '@/src/constants/theme';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { EstudiosBiblicosService } from '@/src/services/estudios-biblicos.service';
import { SessionService } from '@/src/services/session.service';
import { CreateStudyRequest } from '@/src/types/study';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StatusBar, StyleSheet, View } from 'react-native';

let nextPendingStudyId = 0;

export default function EstudioScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const tintColor = Colors[colorScheme].tint;
  const [students, setStudents] = useState<StudyStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAddingStudy, setIsAddingStudy] = useState(false);
  const [deletingStudyId, setDeletingStudyId] = useState<string | null>(null);
  const studentsVersion = useRef(0);
  useFocusEffect(useCallback(() => {
    let isMounted = true;
    const loadVersion = studentsVersion.current;

    const loadStudies = async () => {
      try {
        const userId = await SessionService.getUserId();
        if (!userId) {
          throw new Error('La sesión no contiene un identificador de usuario válido.');
        }

        const cachedStudies = EstudiosBiblicosService.getCachedCurrent(userId);
        if (cachedStudies !== null) {
          if (isMounted && loadVersion === studentsVersion.current) {
            setStudents(cachedStudies.map((study) => ({ ...study, studyId: study.id })));
            setIsLoading(false);
          }
          return;
        }

        setIsLoading(true);
        const currentStudies = await EstudiosBiblicosService.getCurrent(userId);
        if (isMounted && loadVersion === studentsVersion.current) {
          setStudents(currentStudies.map((study) => ({ ...study, studyId: study.id })));
        }
      } catch (error) {
        console.error('Error al cargar los estudios bíblicos:', error);
        if (isMounted) {
          Alert.alert('No se pudieron cargar los estudios', error instanceof Error ? error.message : 'Intenta nuevamente.');
        }
      } finally {
        if (isMounted) setIsLoading(false);
      }
    };

    loadStudies();
    return () => {
      isMounted = false;
    };
  }, []));

  const handleAddStudy = async (data: StudyFormData) => {
    setIsAddingStudy(true);

    try {
      const userId = await SessionService.getUserId();
      if (!userId) {
        throw new Error('La sesión no contiene un identificador de usuario válido.');
      }

      const numericUserId = Number(userId);
      if (!Number.isInteger(numericUserId)) {
        throw new Error('El identificador de usuario de la sesión no es válido.');
      }

      const age = Number(data.edad.trim());
      if (!Number.isFinite(age) || age < 0) {
        throw new Error('La edad debe ser un número válido.');
      }

      const studyRequest: CreateStudyRequest = {
        nombrePersona: data.nombre.trim(),
        telefonoPersona: data.telefono.trim(),
        direccionPersona: data.direccion.trim(),
        edad: age,
        estado: 'en curso',
        idUsuarioAsignado: numericUserId,
        personaQueReporta: numericUserId,
        idGrupo: null,
        frecuencia: data.frecuencia.trim(),
        fechaInicializacion: data.fechaInicializacion.trim(),
      };

      const studyId = await EstudiosBiblicosService.create(studyRequest);
      studentsVersion.current += 1;
      setStudents((currentStudents) => [
        ...currentStudents,
        {
          id: `pending-${Date.now()}-${nextPendingStudyId++}`,
          studyId,
          name: studyRequest.nombrePersona,
          weeks: 'Semana 0/20',
          phone: studyRequest.telefonoPersona,
          address: studyRequest.direccionPersona,
          age: String(studyRequest.edad),
          state: studyRequest.estado,
          reporter: String(studyRequest.personaQueReporta),
          groupId: studyRequest.idGrupo,
          frequency: studyRequest.frecuencia,
          initializationDate: studyRequest.fechaInicializacion,
        },
      ]);
      Alert.alert('Registro Exitoso', `Se ha registrado a ${data.nombre} como tu nuevo estudio bíblico.`);
    } catch (error) {
      console.error('Error al registrar el estudio bíblico:', error);
      Alert.alert('No se pudo registrar el estudio', error instanceof Error ? error.message : 'Intenta nuevamente.');
    } finally {
      setIsAddingStudy(false);
    }
  };

  const handleFindStudyPress = () => {
    Alert.alert('Acción', 'Navegando a Buscar Estudio Bíblico...');
  };

  const handleDeleteStudy = async (student: StudyStudent) => {
    if (!student.studyId) return;

    setDeletingStudyId(student.id);

    try {
      await EstudiosBiblicosService.remove(student.studyId);
      studentsVersion.current += 1;
      setStudents((currentStudents) =>
        currentStudents.filter((currentStudent) => currentStudent.id !== student.id),
      );
      Alert.alert('Estudio eliminado', `Se eliminó correctamente el estudio de ${student.name}.`);
    } catch (error) {
      console.error('Error al eliminar el estudio bíblico:', error);
      Alert.alert('No se pudo eliminar el estudio', error instanceof Error ? error.message : 'Intenta nuevamente.');
    } finally {
      setDeletingStudyId(null);
    }
  };

  const isDark = colorScheme === 'dark';
  const screenBg = isDark ? '#0F172A' : '#F8FAFC';

  return (
    <View style={[styles.mainContainer, { backgroundColor: screenBg }]}>
      <StatusBar barStyle="light-content" />
      
      {/* Header azul superior */}
      <View style={[styles.headerContainer, { backgroundColor: tintColor }]}>
        <TopNavBar
          title="Mis estudios bíblicos"
        />
      </View>

      {/* Cuerpo principal con scroll y solapamiento elegante */}
      <ScrollView 
        style={[styles.bodyScroll, { backgroundColor: screenBg }]} 
        contentContainerStyle={styles.bodyContent} 
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <ActivityIndicator color={tintColor} style={styles.loadingIndicator} />
        ) : students.length === 0 ? (
          <EmptyState
            title="Aún no tienes estudios bíblicos"
            subtitle="Registra tu primer estudio y comienza tu crecimiento espiritual."
          />
        ) : (
          <StudyStudentsCarousel
            students={students}
            onStudentPress={(student) => {
              if (!student.studyId) return;

              router.push({
                pathname: '/(tabs)/estudio/[studentId]',
                params: {
                  studentId: student.studyId,
                  studentName: student.name,
                  weeks: student.weeks,
                  phone: student.phone ?? '',
                  address: student.address ?? '',
                  age: student.age ?? '',
                  studyState: student.state ?? '',
                  reporter: student.reporter ?? '',
                  groupId: student.groupId === null
                    ? 'null'
                    : String(student.groupId ?? ''),
                  frequency: student.frequency ?? '',
                  initializationDate: student.initializationDate ?? '',
                },
              });
            }}
            onDeleteStudent={handleDeleteStudy}
            deletingStudentId={deletingStudyId}
          />
        )}

          {/* Encontrar estudio biblico */}
        <ActionCard 
        title="Encuentra un estudio bíblico"
        subtitle="Hay amigos de esperanza cerca de ti."
        leftIconName="globe"
        onPress={handleFindStudyPress}
          />

        {/* Organismo del Formulario */}
        <AddStudyForm onSubmit={handleAddStudy} />
      </ScrollView>

      <LoadingOverlay
        visible={isAddingStudy}
        accessibilityLabel="Registrando estudio bíblico"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  headerContainer: {
    paddingBottom: 24, // Espacio para que el solapamiento se vea bien
  },
  bodyScroll: {
    flex: 1,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24, // Efecto de solapamiento redondeado sobre el fondo azul
  },
  bodyContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
  loadingIndicator: {
    marginVertical: 48,
  },
});