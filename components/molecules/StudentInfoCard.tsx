import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Student } from '@/src/data/mock-students';

type Props = {
  onPress: () => void;
  student: Student;
};

export function StudentInfoCard({ onPress, student }: Props) {
  return (
    <Pressable
      accessibilityHint="Abre el estudio bíblico del alumno"
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <View style={styles.avatar}>
        <Ionicons name="person-outline" size={23} color="#31589b" />
      </View>
      <View style={styles.details}>
        <Text style={styles.name}>{student.nombre} {student.apellido}</Text>
        <Text style={styles.description}>Estudio bíblico · {student.telefono}</Text>
      </View>
      <Ionicons name="chevron-forward" size={22} color="#31589b" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    alignItems: 'center',
    backgroundColor: '#fff',
    borderColor: '#e3e8f0',
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    minHeight: 82,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  pressed: {
    opacity: 0.75,
  },
  avatar: {
    alignItems: 'center',
    backgroundColor: '#edf2fb',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  details: {
    flex: 1,
    marginHorizontal: 12,
  },
  name: {
    color: '#202a3a',
    fontSize: 16,
    fontWeight: '600',
  },
  description: {
    color: '#687488',
    fontSize: 13,
    marginTop: 4,
  },
});
