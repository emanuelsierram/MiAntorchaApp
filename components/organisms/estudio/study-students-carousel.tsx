import { StudentInfoCard } from '@/components/molecules/estudio/student-info-card';
import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';

export interface StudyStudent {
  id: string;
  studyId: string | null;
  name: string;
  weeks: string;
  phone?: string;
  address?: string;
  age?: string;
  state?: string;
  reporter?: string;
  groupId?: number | null;
  frequency?: string | null;
  initializationDate?: string | null;
}

interface StudyStudentsCarouselProps {
  students: StudyStudent[];
  onStudentPress?: (student: StudyStudent) => void;
  onDeleteStudent?: (student: StudyStudent) => void | Promise<void>;
  deletingStudentId?: string | null;
}

export function StudyStudentsCarousel({
  students,
  onStudentPress,
  onDeleteStudent,
  deletingStudentId = null,
}: StudyStudentsCarouselProps) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.content}
    >
      {students.map((student) => (
        <StudentInfoCard
          key={student.id}
          id={student.id}
          name={student.name}
          weeks={student.weeks}
          frequency={student.frequency}
          isPending={student.studyId === null}
          onPress={student.studyId && onStudentPress ? () => onStudentPress(student) : undefined}
          onDelete={student.studyId && onDeleteStudent ? () => onDeleteStudent(student) : undefined}
          isDeleting={deletingStudentId === student.id}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 16,
    paddingVertical: 16,
  },
});
