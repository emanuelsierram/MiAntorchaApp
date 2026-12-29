import { SectionHeader } from '@/components/molecules/section-header';
import { StudyLessonRow } from '@/components/molecules/estudio/study-lesson-row';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { StudyLessonResponse } from '@/src/types/study';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const PAGE_SIZE = 5;

interface StudyLessonsTableProps {
  lessons: StudyLessonResponse[];
  isLoading: boolean;
  loadError: string | null;
  canRegisterLesson: boolean;
  isRegisteringLesson: boolean;
  onRegisterLesson: () => void;
  onSelectLesson: (lesson: StudyLessonResponse) => void;
  onRetryLoad: () => void;
}

function formatLessonDate(dateTime: string) {
  const date = new Date(dateTime);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Fecha de lección no válida: ${dateTime}`);
  }

  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export function StudyLessonsTable({
  lessons,
  isLoading,
  loadError,
  canRegisterLesson,
  isRegisteringLesson,
  onRegisterLesson,
  onSelectLesson,
  onRetryLoad,
}: StudyLessonsTableProps) {
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(lessons.length / PAGE_SIZE);
  const displayedPage = Math.min(currentPage, Math.max(totalPages, 1));
  const visibleLessons = lessons.slice(
    (displayedPage - 1) * PAGE_SIZE,
    displayedPage * PAGE_SIZE,
  );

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
      {isLoading ? (
        <View style={styles.stateContainer}>
          <ActivityIndicator color={tintColor} />
          <Text style={[styles.stateText, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
            Cargando lecciones...
          </Text>
        </View>
      ) : loadError ? (
        <View style={styles.stateContainer}>
          <Text style={styles.errorText}>{loadError}</Text>
          <TouchableOpacity accessibilityRole="button" onPress={onRetryLoad} style={styles.retryButton}>
            <Text style={[styles.retryText, { color: tintColor }]}>Reintentar</Text>
          </TouchableOpacity>
        </View>
      ) : lessons.length === 0 ? (
        <Text style={[styles.emptyText, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
          Aún no hay lecciones registradas.
        </Text>
      ) : (
        visibleLessons.map((lesson) => (
          <StudyLessonRow
            key={lesson.id}
            lesson={lesson.contadorSemana}
            date={formatLessonDate(lesson.fechaEstudio)}
            observation={lesson.observacion}
            onPress={() => onSelectLesson(lesson)}
          />
        ))
      )}
      {!isLoading && !loadError && totalPages > 1 && (
        <View style={styles.pagination}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Página anterior"
            disabled={displayedPage === 1}
            onPress={() => setCurrentPage(displayedPage - 1)}
            style={[
              styles.pageButton,
              { borderColor: tintColor, opacity: displayedPage === 1 ? 0.45 : 1 },
            ]}
          >
            <Text style={[styles.pageButtonText, { color: tintColor }]}>Anterior</Text>
          </TouchableOpacity>
          <Text style={[styles.pageIndicator, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
            Página {displayedPage} de {totalPages}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Página siguiente"
            disabled={displayedPage === totalPages}
            onPress={() => setCurrentPage(displayedPage + 1)}
            style={[
              styles.pageButton,
              { borderColor: tintColor, opacity: displayedPage === totalPages ? 0.45 : 1 },
            ]}
          >
            <Text style={[styles.pageButtonText, { color: tintColor }]}>Siguiente</Text>
          </TouchableOpacity>
        </View>
      )}
      <TouchableOpacity
        accessibilityRole="button"
        activeOpacity={0.8}
        onPress={onRegisterLesson}
        disabled={!canRegisterLesson}
        style={[
          styles.registerButton,
          { backgroundColor: tintColor, opacity: canRegisterLesson ? 1 : 0.55 },
        ]}
      >
        <Text style={styles.registerButtonText}>
          {isRegisteringLesson ? 'Registrando...' : 'Registrar Estudio'}
        </Text>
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
  stateContainer: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 8,
  },
  stateText: {
    fontSize: 14,
  },
  errorText: {
    color: '#B91C1C',
    fontSize: 14,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: 14,
    paddingVertical: 20,
    textAlign: 'center',
  },
  pagination: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 14,
  },
  pageButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  pageButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  pageIndicator: {
    fontSize: 13,
    fontWeight: '600',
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
