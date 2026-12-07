import { useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { StudentStudyInfo } from '@/components/organisms/StudentStudyInfo';
import { StudyLessonsTable } from '@/components/organisms/StudyLessonsTable';
import { StudentStudyTemplate } from '@/components/templates/StudentStudyTemplate';
import { getMockStudent, mockStudyLessons } from '@/src/data/mock-students';

export default function StudentStudyScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name?: string }>();
  const router = useRouter();
  const student = getMockStudent(id) ?? (name ? {
    id,
    nombre: name,
    apellido: '',
    edad: 'No especificada',
    telefono: 'No disponible',
    direccion: 'No especificada',
    fechaInicio: 'No disponible',
  } : undefined);

  return (
    <StudentStudyTemplate onBack={() => router.back()}>
      {student ? (
        <>
          <StudentStudyInfo student={student} />
          <StudyLessonsTable lessons={mockStudyLessons} />
        </>
      ) : (
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>No se encontró la información del alumno.</Text>
        </View>
      )}
    </StudentStudyTemplate>
  );
}

const styles = StyleSheet.create({
  notFound: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 18,
  },
  notFoundText: {
    color: '#687488',
    fontSize: 15,
  },
});
