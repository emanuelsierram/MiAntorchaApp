import { PrimaryButton } from '@/components/atoms/primary-button';
import { ActivityTypeSearch } from '@/components/molecules/actividades/activity-type-search';
import { FormInputField } from '@/components/molecules/form-input-field';
import { SectionHeader } from '@/components/molecules/section-header';
import { ACTIVITY_TYPES, ActivitySelection, ActivityType } from '@/src/constants/activities';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

function getTomorrow() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1);
  return date;
}

function formatDateForRequest(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T00:00:00`;
}

function formatDateForDisplay(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export type ActivityFormData =
  | {
      tipoActividadId: number;
      tipoActividadCodigo: string;
      fechaRealizacion: string;
    }
  | {
      tipoActividadId: null;
      tipoActividadCodigo: 'OTRA';
      nombreOtraActividad: string;
      fechaRealizacion: string;
    };

interface AddActivityFormProps {
  onSubmit?: (data: ActivityFormData) => Promise<void>;
  activityTypes?: ActivityType[];
}

export function AddActivityForm({
  onSubmit,
  activityTypes = ACTIVITY_TYPES,
}: AddActivityFormProps) {
  const [selectedType, setSelectedType] = useState<ActivitySelection | null>(null);
  const [otherActivity, setOtherActivity] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isDark = useColorScheme() === 'dark';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const cardBorder = isDark ? '#334155' : '#EEF2FA';

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!selectedType || !selectedDate) {
      Alert.alert('Atención', 'Selecciona el tipo de actividad y una fecha futura.');
      return;
    }

    if (selectedType.kind === 'other' && !otherActivity.trim()) {
      Alert.alert('Atención', 'Escribe el nombre de la otra actividad.');
      return;
    }

    if (!onSubmit) {
      Alert.alert(
        'Registro próximamente',
        'El formulario estará listo para registrar actividades cuando se conecte el servicio.',
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const fechaRealizacion = formatDateForRequest(selectedDate);
      const data: ActivityFormData = selectedType.kind === 'other'
        ? {
            tipoActividadId: null,
            tipoActividadCodigo: 'OTRA',
            nombreOtraActividad: otherActivity.trim(),
            fechaRealizacion,
          }
        : {
            tipoActividadId: selectedType.activityType.id,
            tipoActividadCodigo: selectedType.activityType.codigo,
            fechaRealizacion,
          };

      await onSubmit(data);
      setSelectedType(null);
      setOtherActivity('');
      setSelectedDate(null);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={[styles.cardContainer, { backgroundColor: cardBg, borderColor: cardBorder }]}>
      <SectionHeader title="Registrar actividad" iconName="calendar" />
      <Text style={[styles.subtitle, { color: isDark ? '#94A3B8' : '#7584A3' }]}>
        Selecciona el tipo de actividad y completa la información.
      </Text>

      <ActivityTypeSearch
        activityTypes={activityTypes}
        selectedType={selectedType}
        onSelect={(selection) => {
          setSelectedType(selection);
          if (selection.kind !== 'other') setOtherActivity('');
        }}
      />

      {selectedType?.kind === 'other' && (
        <FormInputField
          iconName="pencil"
          label="Nombre de la actividad"
          placeholder="Escribe la actividad"
          value={otherActivity}
          onChangeText={setOtherActivity}
        />
      )}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Seleccionar fecha de realización"
        onPress={() => setIsDatePickerOpen(true)}
      >
        <FormInputField
          iconName="calendar"
          label="Fecha"
          placeholder="Selecciona una fecha futura"
          value={selectedDate ? formatDateForDisplay(selectedDate) : ''}
          onChangeText={() => undefined}
          editable={false}
          style={styles.dateField}
        />
      </Pressable>

      {isDatePickerOpen && (
        <DateTimePicker
          value={selectedDate ?? getTomorrow()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          minimumDate={getTomorrow()}
          onChange={(event, date) => {
            if (!date || event.type === 'dismissed') {
              setIsDatePickerOpen(false);
              return;
            }

            const earliestAllowedDate = getTomorrow();
            date.setHours(0, 0, 0, 0);
            if (date < earliestAllowedDate) {
              Alert.alert('Fecha no válida', 'Selecciona una fecha posterior a hoy.');
              setIsDatePickerOpen(false);
              return;
            }

            setSelectedDate(date);
            setIsDatePickerOpen(false);
          }}
        />
      )}

      <PrimaryButton
        title={isSubmitting ? 'Guardando...' : 'Agregar'}
        onPress={handleSubmit}
        disabled={isSubmitting}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    shadowColor: '#173A72',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 3,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: -7,
    marginBottom: 22,
  },
  dateField: {
    marginBottom: 18,
  },
});
