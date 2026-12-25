import { IconSymbol } from '@/components/atoms/icon-symbol';
import { SectionHeader } from '@/components/molecules/section-header';
import type { ActivityHistoryItem } from '@/src/constants/activities';
import { ACTIVITY_STATUS_LABELS } from '@/src/constants/activities';
import { useAlert } from '@/src/context/alert-context';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

interface ActivityDetailModalProps {
  activity: ActivityHistoryItem;
  onClose: () => void;
}

function formatActivityDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

export function ActivityDetailModal({ activity, onClose }: ActivityDetailModalProps) {
  const [informarObra, setInformarObra] = useState(activity.informarObra);
  const { showAlert } = useAlert();
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const textColor = isDark ? '#F8FAFC' : '#10234D';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const surfaceColor = isDark ? '#1E293B' : '#FFFFFF';
  const fieldColor = isDark ? '#0F172A' : '#F8FAFC';
  const activityName = activity.codigoTipoActividad === 'OTRO'
    ? activity.descripcionOtro?.trim() || activity.nombreTipoActividad
    : activity.nombreTipoActividad;
  const statusLabel = ACTIVITY_STATUS_LABELS[activity.estado] ?? activity.estado;

  const handleInformarObraPress = () => {
    if (informarObra) return;

    showAlert({
      title: 'Confirmar información a la iglesia',
      text: '¿Confirmas que quieres informar esta actividad a la iglesia?',
      confirmText: 'Confirmar',
      cancelText: 'Cancelar',
      onConfirm: () => setInformarObra(true),
    });
  };

  return (
    <Modal
      transparent
      visible
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View pointerEvents="none" style={styles.backdrop} />
        <View style={[styles.modalContent, { backgroundColor: surfaceColor }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar detalles de actividad"
            onPress={onClose}
            style={styles.closeButton}
          >
            <IconSymbol name="xmark" size={20} color={mutedColor} />
          </Pressable>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.content}
          >
            <View style={styles.header}>
              <SectionHeader
                title={activityName}
                iconName="list.bullet"
              />
            </View>

            <View style={[styles.detailField, { backgroundColor: fieldColor }]}>
              <Text style={[styles.fieldLabel, { color: mutedColor }]}>Fecha de realización</Text>
              <Text style={[styles.fieldValue, { color: textColor }]}>
                {formatActivityDate(activity.fechaRealizacion)}
              </Text>
            </View>

            <View style={[styles.detailField, { backgroundColor: fieldColor }]}>
              <Text style={[styles.fieldLabel, { color: mutedColor }]}>Estado</Text>
              <Text style={[styles.fieldValue, { color: textColor }]}>{statusLabel}</Text>
            </View>

            <View style={[styles.detailField, styles.observationsField, { backgroundColor: fieldColor }]}>
              <Text style={[styles.fieldLabel, { color: mutedColor }]}>Observaciones</Text>
              <Text style={[styles.fieldValue, { color: textColor }]}>
                {activity.observaciones?.trim() || 'Sin observaciones'}
              </Text>
            </View>

            {activity.estado === 'HECHO' && (
              <Pressable
                accessibilityRole="checkbox"
                accessibilityState={{ checked: informarObra, disabled: informarObra }}
                disabled={informarObra}
                onPress={handleInformarObraPress}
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
          </ScrollView>
        </View>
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
    paddingRight: 38,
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
  checkboxRow: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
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
});
