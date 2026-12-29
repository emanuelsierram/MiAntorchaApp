import { SectionHeader } from '@/components/molecules/section-header';
import { StudyInfoRow } from '@/components/molecules/estudio/study-info-row';
import { STUDY_FREQUENCY_OPTIONS } from '@/src/constants/study';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { StudyStudentDetails } from '@/src/types/study';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface StudyDetailsCardProps {
  details: StudyStudentDetails;
  isEditing: boolean;
  onToggleEditing: () => void;
  onChangeField: (field: keyof StudyStudentDetails, value: string) => void;
}

export function StudyDetailsCard({
  details,
  isEditing,
  onToggleEditing,
  onChangeField,
}: StudyDetailsCardProps) {
  const isDark = useColorScheme() === 'dark';
  const [isFrequencyOpen, setIsFrequencyOpen] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState(() => (
    parseInitializationDate(details.initializationDate) ?? new Date()
  ));

  const handleDateChange = (event: { type: string }, date?: Date) => {
    if (date && event.type !== 'dismissed') {
      setSelectedDate(date);
      if (Platform.OS !== 'ios') {
        onChangeField('initializationDate', formatDateForRequest(date));
      }
    }

    if (Platform.OS !== 'ios') {
      setIsDatePickerOpen(false);
    }
  };

  return (
    <View style={[
      styles.card,
      {
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        borderColor: isDark ? '#334155' : '#F1F5F9',
      },
    ]}>
      <SectionHeader
        title="Información del estudiante"
        iconName="book.fill"
        rightIconName={isEditing ? 'checkmark' : 'pencil'}
        rightIconColor={isEditing ? '#16A34A' : undefined}
        rightIconBackgroundColor={isEditing ? '#DCFCE7' : undefined}
        onRightIconPress={onToggleEditing}
      />

      <StudyInfoRow
        iconName="person"
        label="Nombre completo"
        value={details.name}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('name', value)}
      />
      <StudyInfoRow
        iconName="phone"
        label="Teléfono"
        value={details.phone}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('phone', value)}
      />
      <StudyInfoRow
        iconName="mappin"
        label="Dirección"
        value={details.address}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('address', value)}
      />
      <StudyInfoRow
        iconName="calendar"
        label="Edad"
        value={details.age}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('age', value)}
      />
      <StudyInfoRow
        iconName="repeat"
        label="Frecuencia"
        value={
          STUDY_FREQUENCY_OPTIONS.find((option) => option.value === details.frequency)?.label
          ?? (details.frequency || 'Selecciona una frecuencia')
        }
        editable={isEditing}
        isEditing={isEditing}
        onPress={() => {
          if (isEditing) setIsFrequencyOpen(true);
        }}
      />
      <StudyInfoRow
        iconName="calendar"
        label="Fecha de realización"
        value={formatInitializationDate(details.initializationDate)}
        editable={isEditing}
        isEditing={isEditing}
        onPress={() => {
          if (!isEditing) return;
          setSelectedDate(parseInitializationDate(details.initializationDate) ?? new Date());
          setIsDatePickerOpen(true);
        }}
      />
      <StudyInfoRow
        iconName="book"
        label="Lección actual"
        value={`${details.currentLesson} de ${details.totalLessons}`}
        isEditing={isEditing}
      />
      <Modal
        transparent
        visible={isFrequencyOpen}
        animationType="fade"
        onRequestClose={() => setIsFrequencyOpen(false)}
      >
        <Pressable style={styles.frequencyModalOverlay} onPress={() => setIsFrequencyOpen(false)}>
          <View style={[styles.frequencyMenu, { backgroundColor: isDark ? '#1E293B' : '#FFFFFF' }]}>
            {STUDY_FREQUENCY_OPTIONS.map((option) => (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                onPress={() => {
                  onChangeField('frequency', option.value);
                  setIsFrequencyOpen(false);
                }}
                style={styles.frequencyOption}
              >
                <Text style={{ color: isDark ? '#F8FAFC' : '#0F172A' }}>{option.label}</Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
      {isDatePickerOpen && Platform.OS === 'ios' && (
        <Modal
          transparent
          visible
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
                value={selectedDate}
                mode="date"
                display="spinner"
                onChange={handleDateChange}
              />
              <View style={styles.datePickerActions}>
                <TouchableOpacity onPress={() => setIsDatePickerOpen(false)}>
                  <Text style={styles.cancelText}>Cancelar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => {
                    onChangeField('initializationDate', formatDateForRequest(selectedDate));
                    setIsDatePickerOpen(false);
                  }}
                >
                  <Text style={styles.confirmText}>Seleccionar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}
      {isDatePickerOpen && Platform.OS !== 'ios' && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}
    </View>
  );
}

function parseInitializationDate(value: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

function formatInitializationDate(value: string) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function formatDateForRequest(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00`;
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
    marginBottom: 16,
  },
  datePickerOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  frequencyModalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    justifyContent: 'center',
    padding: 24,
  },
  frequencyMenu: {
    borderRadius: 16,
    paddingVertical: 8,
  },
  frequencyOption: {
    paddingHorizontal: 20,
    paddingVertical: 16,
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
  cancelText: {
    color: '#64748B',
    fontSize: 15,
    fontWeight: '600',
  },
  confirmText: {
    color: '#0B449B',
    fontSize: 15,
    fontWeight: '700',
  },
});
