import { IconSymbol } from '@/components/atoms/icon-symbol';
import { PrimaryButton } from '@/components/atoms/primary-button';
import { FormInputField } from '@/components/molecules/form-input-field';
import { StatusToast } from '@/components/molecules/status-toast';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import type { ActivityHistoryItem } from '@/src/constants/activities';
import { ACTIVITY_STATUS_LABELS } from '@/src/constants/activities';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { ActividadesService } from '@/src/services/actividades.service';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

interface ActivityDetailModalProps {
  activity: ActivityHistoryItem;
  onClose: () => void;
  onSaved?: (activity: ActivityHistoryItem) => void;
}

function formatActivityDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function parseDateKey(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function ActivityDetailModal({ activity, onClose, onSaved }: ActivityDetailModalProps) {
  const [informarObra, setInformarObra] = useState(activity.informarObra);
  const [fechaRealizacion, setFechaRealizacion] = useState(activity.fechaRealizacion);
  const [observaciones, setObservaciones] = useState(activity.observaciones ?? '');
  const [markAsDone, setMarkAsDone] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [requestNotice, setRequestNotice] = useState<{
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null>(null);
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const textColor = isDark ? '#F8FAFC' : '#10234D';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const surfaceColor = isDark ? '#1E293B' : '#FFFFFF';
  const fieldColor = isDark ? '#0F172A' : '#F8FAFC';
  const isCompleted = activity.estado === 'HECHO';
  const activityName = activity.codigoTipoActividad === 'OTRO'
    ? activity.descripcionOtro?.trim() || activity.nombreTipoActividad
    : activity.nombreTipoActividad;
  const currentStatusLabel = ACTIVITY_STATUS_LABELS[activity.estado] ?? activity.estado;

  const handleInformarObraPress = () => {
    setInformarObra(true);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (isSaving) return;
    if (informarObra && !observaciones.trim()) {
      setRequestNotice({
        title: 'Faltan observaciones',
        message: 'Agrega observaciones para informar esta actividad a la iglesia.',
        variant: 'error',
      });
      return;
    }

    setIsSaving(true);
    setRequestNotice(null);
    try {
      const savedFechaRealizacion = isCompleted ? activity.fechaRealizacion : fechaRealizacion;
      const savedObservaciones = observaciones.trim() || null;
      if (isCompleted) {
        await ActividadesService.updateCompleted(activity.id, {
          idTipoActividad: activity.idTipoActividad,
          descripcionOtro: activity.descripcionOtro,
          fechaRealizacion: savedFechaRealizacion,
          informarObra,
          observaciones: savedObservaciones,
          estado: 'HECHO',
        });
      } else {
        await ActividadesService.update(activity.id, {
          idTipoActividad: activity.idTipoActividad,
          descripcionOtro: activity.descripcionOtro,
          fechaRealizacion: savedFechaRealizacion,
          informarObra,
          observaciones: savedObservaciones,
        });
        if (markAsDone) {
          await ActividadesService.markAsDone(activity.id);
        }
      }

      onSaved?.({
        ...activity,
        fechaRealizacion: savedFechaRealizacion,
        informarObra,
        observaciones: savedObservaciones,
        estado: isCompleted || markAsDone ? 'HECHO' : activity.estado,
      });
      onClose();
    } catch (error) {
      console.error('[ActivityDetailModal] Error al guardar actividad:', error);
      setRequestNotice({
        title: 'No se pudo guardar la actividad',
        message: error instanceof Error ? error.message : 'Intenta nuevamente.',
        variant: 'error',
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    if (isSaving) return;
    onClose();
  };

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={handleClose}
    >
      <View style={styles.overlay}>
        <View pointerEvents="none" style={styles.backdrop} />
        <View style={[styles.modalContent, { backgroundColor: surfaceColor }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar detalles de actividad"
            accessibilityState={{ disabled: isSaving }}
            disabled={isSaving}
            onPress={handleClose}
            style={styles.closeButton}
          >
            <IconSymbol name="xmark" size={20} color={mutedColor} />
          </Pressable>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <View style={styles.header}>
              {isCompleted && !isEditing ? (
                <View style={styles.headerIcon}>
                  <IconSymbol name="list.bullet" size={26} color={tintColor} />
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={isEditing ? 'Volver al detalle' : 'Editar actividad'}
                  accessibilityState={{ disabled: isSaving }}
                  disabled={isSaving}
                  onPress={() => {
                    if (isEditing) {
                      setFechaRealizacion(activity.fechaRealizacion);
                      setObservaciones(activity.observaciones ?? '');
                      setInformarObra(activity.informarObra);
                      setMarkAsDone(false);
                      setIsDatePickerOpen(false);
                      setRequestNotice(null);
                    }
                    setIsEditing((editing) => !editing);
                  }}
                  style={styles.headerIcon}
                >
                  <IconSymbol
                    name={isEditing ? 'chevron.left' : 'pencil'}
                    size={22}
                    color={tintColor}
                  />
                </Pressable>
              )}
              <Text style={[styles.activityTitle, { color: textColor }]}>{activityName}</Text>
            </View>

            {isEditing && !isCompleted ? (
              <>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Seleccionar fecha de realización"
                  disabled={isSaving}
                  onPress={() => setIsDatePickerOpen(true)}
                >
                  <FormInputField
                    iconName="calendar"
                    label="Fecha de realización"
                    placeholder="Selecciona una fecha"
                    value={formatActivityDate(fechaRealizacion)}
                    onChangeText={() => undefined}
                    editable={false}
                    style={styles.editableDateField}
                  />
                </Pressable>
                {isDatePickerOpen && (
                  <>
                    <DateTimePicker
                      value={parseDateKey(fechaRealizacion)}
                      mode="date"
                      display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                      onChange={(event, date) => {
                        if (event.type === 'dismissed') {
                          setIsDatePickerOpen(false);
                          return;
                        }
                        if (date) setFechaRealizacion(toDateKey(date));
                        if (Platform.OS !== 'ios') setIsDatePickerOpen(false);
                      }}
                    />
                    {Platform.OS === 'ios' && (
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => setIsDatePickerOpen(false)}
                        style={styles.datePickerDoneButton}
                      >
                        <Text style={[styles.datePickerDoneText, { color: tintColor }]}>Listo</Text>
                      </Pressable>
                    )}
                  </>
                )}
              </>
            ) : (
              <View style={[styles.detailField, { backgroundColor: fieldColor }]}>
                <Text style={[styles.fieldLabel, { color: mutedColor }]}>Fecha de realización</Text>
                <Text style={[styles.fieldValue, { color: textColor }]}>
                  {formatActivityDate(activity.fechaRealizacion)}
                </Text>
              </View>
            )}

            {isEditing && !isCompleted ? (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel="Cambiar estado a Realizado"
                accessibilityState={{ checked: markAsDone, disabled: isSaving }}
                disabled={isSaving}
                onPress={() => {
                  const nextValue = !markAsDone;
                  setMarkAsDone(nextValue);
                  if (!nextValue) setInformarObra(false);
                }}
                style={styles.checkboxRow}
              >
                <Text style={[styles.checkboxLabel, { color: textColor }]}>
                  Marcar como realizado
                </Text>
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: markAsDone ? tintColor : '#94A3B8',
                      backgroundColor: markAsDone ? tintColor : 'transparent',
                    },
                  ]}
                >
                  {markAsDone && <IconSymbol name="checkmark" size={15} color="#FFFFFF" />}
                </View>
              </Pressable>
            ) : (
              <View style={[styles.detailField, { backgroundColor: fieldColor }]}>
                <Text style={[styles.fieldLabel, { color: mutedColor }]}>Estado</Text>
                <Text style={[styles.fieldValue, { color: textColor }]}>{currentStatusLabel}</Text>
              </View>
            )}

            {isEditing ? (
              <FormInputField
                iconName="pencil"
                label={informarObra ? 'Observaciones *' : 'Observaciones'}
                placeholder="Agrega observaciones"
                value={observaciones}
                onChangeText={setObservaciones}
                editable={!isSaving}
                multiline
                style={styles.observationsInput}
              />
            ) : (
              <View style={[styles.detailField, styles.observationsField, { backgroundColor: fieldColor }]}>
                <Text style={[styles.fieldLabel, { color: mutedColor }]}>Observaciones</Text>
                <Text style={[styles.fieldValue, { color: textColor }]}>
                  {activity.observaciones?.trim() || 'Sin observaciones'}
                </Text>
              </View>
            )}

            {(isEditing ? isCompleted || markAsDone : isCompleted) && (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityLabel="Informar a la iglesia"
                accessibilityState={{ checked: informarObra, disabled: isSaving }}
                disabled={isSaving}
                onPress={isEditing
                  ? () => setInformarObra((checked) => !checked)
                  : handleInformarObraPress}
                style={styles.checkboxRow}
              >
                <Text style={[styles.checkboxLabel, { color: textColor }]}>
                  ¿Informar a la iglesia?
                </Text>
                <View
                  style={[
                    styles.checkbox,
                    {
                      borderColor: informarObra ? tintColor : '#94A3B8',
                      backgroundColor: informarObra ? tintColor : 'transparent',
                    },
                  ]}
                >
                  {informarObra && <IconSymbol name="checkmark" size={15} color="#FFFFFF" />}
                </View>
              </Pressable>
            )}
            {isEditing && (
              <PrimaryButton
                title={isSaving ? 'Guardando...' : 'Guardar'}
                onPress={() => { void handleSave(); }}
                disabled={isSaving}
                style={styles.saveButton}
              />
            )}
          </ScrollView>
        </View>
        {requestNotice && (
          <StatusToast
            title={requestNotice.title}
            message={requestNotice.message}
            variant={requestNotice.variant}
            top={70}
            onDismiss={() => setRequestNotice(null)}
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
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  modalContent: {
    position: 'relative',
    maxHeight: '85%',
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
  },
  closeButton: {
    position: 'absolute',
    top: 10,
    right: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  content: {
    paddingBottom: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingRight: 38,
    marginBottom: 16,
  },
  headerIcon: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  activityTitle: {
    flex: 1,
    flexShrink: 1,
    fontSize: 18,
    fontWeight: '700',
  },
  detailField: {
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  observationsField: {
    minHeight: 76,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 5,
  },
  fieldValue: {
    fontSize: 15,
    lineHeight: 21,
  },
  editableDateField: {
    marginBottom: 6,
  },
  datePickerDoneButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  datePickerDoneText: {
    fontSize: 15,
    fontWeight: '700',
  },
  observationsInput: {
    marginBottom: 4,
  },
  checkboxRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 8,
    marginTop: 2,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxLabel: {
    flexShrink: 1,
    fontSize: 15,
    fontWeight: '600',
  },
  saveButton: {
    marginTop: 12,
  },
});
