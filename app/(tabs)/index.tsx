import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { StudentInfoCard } from '@/components/molecules/StudentInfoCard';
import { mockStudents } from '@/src/data/mock-students';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <ScrollView contentContainerStyle={styles.content} style={styles.container}>
      <Text style={styles.title}>Estudiantes</Text>
      <Text style={styles.subtitle}>Estudios bíblicos activos</Text>
      <View style={styles.cards}>
        {mockStudents.map((student) => (
          <StudentInfoCard
            key={student.id}
            onPress={() => router.push(`/students/${student.id}/study`)}
            student={student}
          />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#f6f8fc',
    flex: 1,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 26,
    paddingBottom: 24,
  },
  title: {
    color: '#202a3a',
    fontSize: 26,
    fontWeight: '700',
  },
  subtitle: {
    color: '#687488',
    fontSize: 15,
    marginTop: 6,
  },
  cards: {
    marginTop: 22,
  },
});
