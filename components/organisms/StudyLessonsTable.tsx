import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { FormHeader } from '@/components/molecules/form-header';
import type { StudyLesson } from '@/src/data/mock-students';

type Props = {
  lessons: StudyLesson[];
};

function formatDate(dateTime: string) {
  const [year, month, day] = dateTime.split('T')[0].split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('es-MX', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function StudyLessonsTable({ lessons }: Props) {
  const [selectedLesson, setSelectedLesson] = useState<StudyLesson | null>(null);

  return (
    <View style={styles.card}>
      <FormHeader title="Lecciones" />
      <View style={[styles.row, styles.tableHeader]}>
        <Text style={[styles.headerText, styles.weekColumn]}>Lección</Text>
        <Text style={[styles.headerText, styles.dateColumn]}>Fecha</Text>
        <Text style={[styles.headerText, styles.observationColumn]}>Observación</Text>
        <View style={styles.arrowColumn} />
      </View>
      {lessons.map((lesson) => (
        <Pressable
          accessibilityHint={`Muestra los detalles de la lección ${lesson.contadorSemana}`}
          accessibilityRole="button"
          key={lesson.id}
          onPress={() => setSelectedLesson(lesson)}
          style={({ pressed }) => [styles.row, styles.lessonRow, pressed && styles.pressed]}>
          <Text style={[styles.cell, styles.weekColumn]}>{lesson.contadorSemana}</Text>
          <Text style={[styles.cell, styles.dateColumn]}>{formatDate(lesson.fechaEstudio)}</Text>
          <Text numberOfLines={2} style={[styles.cell, styles.observationColumn]}>
            {lesson.observacion}
          </Text>
          <Ionicons name="chevron-forward" size={19} color="#31589b" style={styles.arrowColumn} />
        </Pressable>
      ))}
      <Pressable accessibilityRole="button" onPress={() => {}} style={styles.registerButton}>
        <Text style={styles.registerButtonText}>Registrar estudio</Text>
      </Pressable>
      <Modal
        animationType="fade"
        onRequestClose={() => setSelectedLesson(null)}
        transparent
        visible={selectedLesson !== null}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <FormHeader
              title={`Lección ${selectedLesson?.contadorSemana ?? ''}`}
              action={
                <Pressable
                  accessibilityLabel="Cerrar detalles"
                  accessibilityRole="button"
                  onPress={() => setSelectedLesson(null)}
                  style={styles.closeButton}>
                  <Ionicons name="close" size={22} color="#31589b" />
                </Pressable>
              }
            />
            {selectedLesson && (
              <>
                <Text style={styles.modalLabel}>Fecha</Text>
                <Text style={styles.modalValue}>{formatDate(selectedLesson.fechaEstudio)}</Text>
                <Text style={styles.modalLabel}>Observación</Text>
                <Text style={styles.modalValue}>{selectedLesson.observacion}</Text>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderColor: '#e3e8f0',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 24,
    paddingHorizontal: 12,
    paddingBottom: 14,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
  },
  tableHeader: {
    borderBottomColor: '#e3e8f0',
    borderBottomWidth: 1,
    minHeight: 38,
  },
  headerText: {
    color: '#687488',
    fontSize: 12,
    fontWeight: '600',
  },
  weekColumn: {
    width: 58,
  },
  dateColumn: {
    width: 92,
  },
  observationColumn: {
    flex: 1,
  },
  arrowColumn: {
    textAlign: 'right',
    width: 22,
  },
  lessonRow: {
    borderBottomColor: '#edf0f5',
    borderBottomWidth: 1,
    minHeight: 54,
  },
  cell: {
    color: '#202a3a',
    fontSize: 12,
    paddingVertical: 8,
    paddingRight: 4,
  },
  pressed: {
    backgroundColor: '#f5f7fb',
  },
  registerButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: '#31589b',
    borderRadius: 8,
    marginTop: 14,
    minHeight: 42,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  modalCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingBottom: 20,
    width: '100%',
  },
  closeButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
  },
  modalLabel: {
    color: '#687488',
    fontSize: 13,
    marginTop: 12,
  },
  modalValue: {
    color: '#202a3a',
    fontSize: 15,
    marginTop: 4,
  },
});
