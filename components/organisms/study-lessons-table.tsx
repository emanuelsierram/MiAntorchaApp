import { SectionHeader } from '@/components/molecules/section-header';
import { StudyLessonRow } from '@/components/molecules/study-lesson-row';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { StudyLessonResponse } from '@/src/types/study';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface StudyLessonsTableProps {
  lessons: StudyLessonResponse[];
}

function formatLessonDate(dateTime: string) {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Fecha de lección no válida: ${dateTime}`);
  }

  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function StudyLessonsTable({ lessons }: StudyLessonsTableProps) {
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');

  return (
    <View style={[
      styles.card,
      {
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        borderColor: isDark ? '#334155' : '#F1F5F9',
      },
    ]}>
      <SectionHeader title="Historial de lecciones" iconName="book.fill" />
      <View style={[styles.columnHeader, { backgroundColor: isDark ? '#172554' : '#EEF4FF' }]}>
        <Text style={[styles.lessonColumn, styles.headerText, { color: isDark ? '#DBEAFE' : '#1E3A70' }]}>Lección</Text>
        <Text style={[styles.dateColumn, styles.headerText, { color: isDark ? '#DBEAFE' : '#1E3A70' }]}>Fecha</Text>
        <Text style={[styles.observationColumn, styles.headerText, { color: isDark ? '#DBEAFE' : '#1E3A70' }]}>Observación</Text>
        <View style={styles.arrowSpacer} />
      </View>
      {lessons.map((lesson) => (
        <StudyLessonRow
          key={lesson.id}
          lesson={lesson.contadorSemana}
          date={formatLessonDate(lesson.fechaEstudio)}
          observation={lesson.observacion}
        />
      ))}
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.8}
        style={[styles.registerButton, { backgroundColor: tintColor }]}
      >
        <Text style={styles.registerButtonText}>Registrar Leccion</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 3,
    marginBottom: 24,
  },
  columnHeader: {
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 10,
    gap: 8,
  },
  headerText: {
    fontSize: 13,
    fontWeight: '600',
  },
  lessonColumn: {
    flex: 0.65,
  },
  dateColumn: {
    flex: 1.15,
  },
  observationColumn: {
    flex: 1.35,
  },
  arrowSpacer: {
    width: 20,
  },
  registerButton: {
    minHeight: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  registerButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
