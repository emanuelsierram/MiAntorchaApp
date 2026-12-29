import { Checkbox } from '@/components/atoms/checkbox';
import { IconSymbol } from '@/components/atoms/icon-symbol';
import { PrimaryButton } from '@/components/atoms/primary-button';
import { FormInputField } from '@/components/molecules/form-input-field';
import { SectionHeader } from '@/components/molecules/section-header';
import { StatusToast } from '@/components/molecules/status-toast';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import type { ActivityItem, ActivityTaskUpdate } from '@/components/organisms/actividades/weekly-activities-list';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

interface ActivityTaskModalProps {
  activity: ActivityItem;
  onCancel: () => void;
  onComplete: (update: ActivityTaskUpdate) => Promise<void>;
}

export function ActivityTaskModal({ activity, onCancel, onComplete }: ActivityTaskModalProps) {
  const [observaciones, setObservaciones] = useState(activity.observaciones ?? '');
  const [observationError, setObservationError] = useState<string | null>(null);
  const [informarObra, setInformarObra] = useState(activity.informarObra);
  const [isCompleting, setIsCompleting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestNotice, setRequestNotice] = useState<{
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null>(null);
  const [progress] = useState(() => new Animated.Value(0));
  const progressAnimation = useRef<Animated.CompositeAnimation | null>(null);
  const isDark = useColorScheme() === 'dark';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';

  const toggleInformarObra = () => {
    const nextValue = !informarObra;
    setInformarObra(nextValue);
    setObservationError(
      nextValue && !observaciones.trim()
        ? 'Las observaciones son obligatorias para informar a la iglesia.'
        : null,
    );
  };
  const dismissRequestNotice = useCallback(() => setRequestNotice(null), []);

  useEffect(() => () => progressAnimation.current?.stop(), []);

  const handleCancel = () => {
    if (isSubmitting) return;
    progressAnimation.current?.stop();
    onCancel();
  };

  const animateProgressTo = (toValue: number, duration: number) =>
    new Promise<void>((resolve) => {
      progressAnimation.current = Animated.timing(progress, {
        toValue,
        duration,
        useNativeDriver: false,
      });
      progressAnimation.current.start(() => resolve());
    });

  const submitCompletion = async () => {
    setIsSubmitting(true);
    setRequestNotice(null);
    try {
      await Promise.all([
        onComplete({
          observaciones: observaciones.trim() || null,
          informarObra,
        }),
        animateProgressTo(0.9, 1000),
      ]);
      await animateProgressTo(1, 250);
      await new Promise<void>((resolve) => setTimeout(resolve, 250));
      onCancel();
    } catch (error) {
      progressAnimation.current?.stop();
      setRequestNotice({
        title: 'No se pudo completar la actividad',
        message: error instanceof Error ? error.message : 'Intenta nuevamente.',
        variant: 'error',
      });
      setIsCompleting(false);
      progress.setValue(0);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleComplete = () => {
    if (isCompleting) return;
    if (informarObra && !observaciones.trim()) {
      setObservationError('Las observaciones son obligatorias para informar a la iglesia.');
      return;
    }

    setObservationError(null);
    setIsCompleting(true);
    progress.setValue(0);
    void submitCompletion();
  };

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <View style={styles.overlay}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Cerrar detalles de actividad"
          onPress={handleCancel}
          style={StyleSheet.absoluteFill}
        />
        <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar detalles de actividad"
            onPress={handleCancel}
            style={styles.closeButton}
          >
            <IconSymbol name="xmark" size={20} color={mutedColor} />
          </Pressable>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.headerRow}>
              <View style={styles.sectionHeader}>
                <SectionHeader
                  title={activity.nombreTipoActividad}
                  iconName={activity.iconName}
                />
              </View>
            </View>

            {activity.codigoTipoActividad === 'OTRO' && activity.descripcionOtro?.trim() ? (
              <View style={[styles.otherDescription, { backgroundColor: isDark ? '#0F172A' : '#F1F5F9' }]}>
                <Text style={[styles.otherDescriptionLabel, { color: mutedColor }]}>
                  Descripción de actividad
                </Text>
                <Text style={[styles.otherDescriptionText, { color: textColor }]}>
                  {activity.descripcionOtro}
                </Text>
              </View>
            ) : null}

            <FormInputField
              iconName="pencil"
              label={informarObra ? 'Observaciones *' : 'Observaciones'}
              placeholder="Agrega observaciones"
              value={observaciones}
              onChangeText={(value) => {
                setObservaciones(value);
                if (value.trim()) setObservationError(null);
              }}
              editable={!isCompleting}
              multiline
            />
            {observationError ? (
              <Text accessibilityRole="alert" style={styles.fieldError}>
                {observationError}
              </Text>
            ) : null}

            <View style={styles.checkboxRow}>
              <Checkbox
                checked={informarObra}
                onPress={isCompleting ? undefined : toggleInformarObra}
              />
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: informarObra }}
                onPress={isCompleting ? undefined : toggleInformarObra}
                style={styles.checkboxLabelButton}
              >
                <Text style={[styles.checkboxLabel, { color: textColor }]}>
                  ¿Informar a Iglesia?
                </Text>
              </Pressable>
            </View>

            <PrimaryButton
              title={isCompleting ? 'Completando...' : 'Completar'}
              onPress={handleComplete}
              disabled={isCompleting}
              progress={isCompleting ? progress : undefined}
              progressColor="#60A5FA"
            />
          </ScrollView>
        </View>
        {requestNotice && (
          <StatusToast
            title={requestNotice.title}
            message={requestNotice.message}
            variant={requestNotice.variant}
            top={70}
            onDismiss={dismissRequestNotice}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  modalContent: {
    position: 'relative',
    maxHeight: '90%',
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 44,
  },
  sectionHeader: {
    flex: 1,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  otherDescription: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  otherDescriptionLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 4,
  },
  otherDescriptionText: {
    fontSize: 15,
    lineHeight: 21,
  },
  fieldError: {
    color: '#B91C1C',
    fontSize: 13,
    marginTop: -8,
    marginBottom: 16,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  checkboxLabelButton: {
    flex: 1,
    minHeight: 44,
    justifyContent: 'center',
  },
  checkboxLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
});
