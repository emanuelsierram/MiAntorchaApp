import { PrimaryButton } from '@/components/atoms/primary-button';
import { ActivityTypeSearch } from '@/components/molecules/actividades/activity-type-search';
import { FormInputField } from '@/components/molecules/form-input-field';
import { SectionHeader } from '@/components/molecules/section-header';
import { ActivityType } from '@/src/constants/activities';
import { ActividadesService } from '@/src/services/actividades.service';
import { SessionService } from '@/src/services/session.service';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useEffect, useState } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

function getToday() {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDateForRequest(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function formatDateForDisplay(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()}`;
}

export interface ActivityFormData {
  tipoActividadId: number;
  tipoActividadCodigo: string;
  fechaRealizacion: string;
  descripcionOtro?: string;
}

interface AddActivityFormProps {
  onSubmit: (data: ActivityFormData) => Promise<boolean>;
}

export function AddActivityForm({ onSubmit }: AddActivityFormProps) {
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
  const [selectedType, setSelectedType] = useState<ActivityType | null>(null);
  const [otherActivity, setOtherActivity] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  const [typeLoadError, setTypeLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const isDark = useColorScheme() === 'dark';
  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const cardBorder = isDark ? '#334155' : '#EEF2FA';

  const handleRetryActivityTypes = () => {
    setIsLoadingTypes(true);
    setTypeLoadError(null);
    setLoadAttempt((attempt) => attempt + 1);
  };

  useEffect(() => {
    let isMounted = true;
    const controller = new AbortController();

    void SessionService.getToken()
      .then((token) => {
        if (!token || !isMounted || controller.signal.aborted) return null;
        return ActividadesService.getTypes(controller.signal);
      })
      .then((types) => {
        if (isMounted && types) setActivityTypes(types);
      })
      .catch((error: unknown) => {
        if (!isMounted) return;
        const message = error instanceof Error
          ? error.message
          : 'No se pudieron cargar los tipos de actividad.';
        console.error('[ActividadesService] Error al cargar tipos de actividad:', error);
        setTypeLoadError(message);
      })
      .finally(() => {
        if (isMounted) setIsLoadingTypes(false);
      });

    return () => {
      isMounted = false;
      controller.abort();
    };
  }, [loadAttempt]);

  const handleSubmit = async () => {
    if (isSubmitting) return;

    if (!selectedType || !selectedDate) {
      Alert.alert('Atención', 'Selecciona el tipo de actividad y una fecha desde hoy.');
      return;
    }

    if (selectedType.codigo === 'OTRO' && !otherActivity.trim()) {
      Alert.alert('Atención', 'Escribe el nombre de la otra actividad.');
      return;
    }

    setIsSubmitting(true);
    try {
      const fechaRealizacion = formatDateForRequest(selectedDate);
      const data: ActivityFormData = {
        tipoActividadId: selectedType.id,
        tipoActividadCodigo: selectedType.codigo,
        fechaRealizacion,
        ...(selectedType.codigo === 'OTRO' ? { descripcionOtro: otherActivity.trim() } : {}),
      };

      const submitted = await onSubmit(data);
      if (!submitted) return;

      setSelectedType(null);
      setOtherActivity('');
      setSelectedDate(null);
    } catch (error) {
      Alert.alert(
        'No se pudo registrar la actividad',
        error instanceof Error ? error.message : 'Intenta nuevamente.',
      );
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
        onSelect={(activityType) => {
          setSelectedType(activityType);
          if (activityType.codigo !== 'OTRO') setOtherActivity('');
        }}
        isLoading={isLoadingTypes}
        errorMessage={typeLoadError}
        onRetry={handleRetryActivityTypes}
      />

      {selectedType?.codigo === 'OTRO' && (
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
          placeholder="Selecciona hoy o una fecha futura"
          value={selectedDate ? formatDateForDisplay(selectedDate) : ''}
          onChangeText={() => undefined}
          editable={false}
          style={styles.dateField}
        />
      </Pressable>

      {isDatePickerOpen && (
        <DateTimePicker
          value={selectedDate ?? getToday()}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          minimumDate={getToday()}
          onChange={(event, date) => {
            if (!date || event.type === 'dismissed') {
              setIsDatePickerOpen(false);
              return;
            }

            const earliestAllowedDate = getToday();
            date.setHours(0, 0, 0, 0);
            if (date < earliestAllowedDate) {
              Alert.alert('Fecha no válida', 'Selecciona hoy o una fecha futura.');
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
