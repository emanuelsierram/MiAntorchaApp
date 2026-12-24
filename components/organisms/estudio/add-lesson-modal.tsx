import { IconSymbol } from '@/components/atoms/icon-symbol';
import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import { StudyLessonDateField } from '@/components/molecules/estudio/study-lesson-date-field';
import { StudyLessonObservationField } from '@/components/molecules/estudio/study-lesson-observation-field';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { StudyLessonResponse } from '@/src/types/study';
import React, { useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export interface AddLessonFormData {
  date: Date;
  observation: string;
}

interface AddLessonModalProps {
  visible: boolean;
  lessonNumber: number;
  lesson?: StudyLessonResponse | null;
  isSubmitting: boolean;
  submitError: string | null;
  onClose: () => void;
  onSubmit?: (data: AddLessonFormData) => Promise<boolean>;
  onDelete?: () => Promise<boolean>;
}

function formatDateForDisplay(date: Date | null) {
  if (!date) return '';
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

function getLessonDate(lesson: StudyLessonResponse | null | undefined) {
  if (!lesson) return null;
  const date = new Date(lesson.fechaEstudio);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function AddLessonModal({
  visible,
  lessonNumber,
  lesson = null,
  isSubmitting,
  submitError,
  onClose,
  onSubmit,
  onDelete,
}: AddLessonModalProps) {
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');
  const maximumDate = new Date();
  maximumDate.setHours(23, 59, 59, 999);
  const isEditingLesson = lesson !== null;
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => getLessonDate(lesson));
  const [observation, setObservation] = useState(lesson?.observacion ?? '');
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [dateError, setDateError] = useState('');

  const handleClose = () => {
    setSelectedDate(getLessonDate(lesson));
    setObservation(lesson?.observacion ?? '');
    setDateError('');
    setIsDatePickerOpen(false);
    onClose();
  };

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (date && event.type !== 'dismissed') {
      setSelectedDate(date);
      setDateError('');
    }

    if (Platform.OS !== 'ios') {
      setIsDatePickerOpen(false);
    }
  };

  const handleSubmit = async () => {
    if (!onSubmit) return;
    if (!selectedDate) {
      setDateError('Selecciona la fecha de la lección.');
      return;
    }

    const saved = await onSubmit({ date: selectedDate, observation: observation.trim() });
    if (saved) handleClose();
  };

  const handleDelete = async () => {
    if (!onDelete) return;
    const deleted = await onDelete();
    if (deleted) handleClose();
  };

  return (
    <>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSubmitting) handleClose();
        }}
      >
        <View style={styles.overlay}>
          <View style={[styles.card, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
            <View style={styles.header}>
              <View style={[styles.personIcon, { backgroundColor: tintColor }]}>
                <IconSymbol name="person" size={25} color="#FFFFFF" />
              </View>
              <Text style={[styles.title, { color: textColor }]}>
                {isEditingLesson ? 'Actualizar' : 'Agregar'} Lección {lessonNumber}
              </Text>
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                onPress={handleClose}
                disabled={isSubmitting}
                style={[styles.closeButton, { backgroundColor: isDark ? '#334155' : '#F1F5F9' }]}
              >
                <IconSymbol name="xmark" size={20} color={iconColor} />
              </TouchableOpacity>
            </View>

            <StudyLessonDateField
              value={formatDateForDisplay(selectedDate)}
              error={dateError}
              onPress={() => setIsDatePickerOpen(true)}
            />
            <StudyLessonObservationField value={observation} onChangeText={setObservation} />
            {submitError ? (
              <Text accessibilityRole="alert" style={styles.submitError}>{submitError}</Text>
            ) : null}

            <View style={styles.actions}>
              {isEditingLesson ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={handleDelete}
                  disabled={isSubmitting}
                  style={[styles.actionButton, styles.deleteButton]}
                >
                  <Text style={styles.deleteText}>Eliminar</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  accessibilityRole="button"
                  onPress={handleClose}
                  disabled={isSubmitting}
                  style={[styles.actionButton, styles.cancelButton, { borderColor: tintColor }]}
                >
                  <Text style={[styles.cancelText, { color: tintColor }]}>Cancelar</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity
                accessibilityRole="button"
                onPress={handleSubmit}
                disabled={isSubmitting}
                style={[
                  styles.actionButton,
                  styles.addButton,
                  {
                    backgroundColor: tintColor,
                    borderColor: tintColor,
                  },
                ]}
              >
                <Text style={styles.addText}>
                  {isEditingLesson ? 'Actualizar' : 'Agregar'}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <LoadingOverlay
            visible={isSubmitting}
            accessibilityLabel="Procesando lección"
          />
        </View>
      </Modal>

      {Platform.OS === 'ios' && isDatePickerOpen && (
        <Modal
          visible
          transparent
          animationType="fade"
          onRequestClose={() => setIsDatePickerOpen(false)}
        >
          <View style={styles.datePickerOverlay}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Cerrar selector de fecha"
              onPress={() => setIsDatePickerOpen(false)}
              style={StyleSheet.absoluteFill}
            />
            <View style={[styles.datePickerCard, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
              <DateTimePicker
                value={selectedDate ?? new Date()}
                mode="date"
                display="spinner"
                maximumDate={maximumDate}
                onChange={handleDateChange}
              />
              <View style={styles.datePickerActions}>
                <TouchableOpacity onPress={() => setIsDatePickerOpen(false)}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => setIsDatePickerOpen(false)}>
                  <Text style={styles.addText}>Seleccionar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {Platform.OS !== 'ios' && isDatePickerOpen && (
        <DateTimePicker
          value={selectedDate ?? new Date()}
          mode="date"
          display="default"
          maximumDate={maximumDate}
          onChange={handleDateChange}
        />
      )}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 480,
    borderRadius: 24,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    gap: 12,
  },
  personIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
  },
  closeButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 2,
  },
  submitError: {
    color: '#B91C1C',
    fontSize: 13,
    marginTop: -8,
    marginBottom: 12,
  },
  actionButton: {
    flex: 1,
    minHeight: 50,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
  },
  deleteButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#B91C1C',
  },
  deleteText: {
    color: '#B91C1C',
    fontSize: 15,
    fontWeight: '600',
  },
  cancelText: {
    fontSize: 15,
    fontWeight: '600',
  },
  addButton: {
    borderWidth: 1,
  },
  addText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  datePickerOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  datePickerCard: {
    borderRadius: 16,
    padding: 16,
  },
  datePickerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 24,
    paddingTop: 12,
  },
});
