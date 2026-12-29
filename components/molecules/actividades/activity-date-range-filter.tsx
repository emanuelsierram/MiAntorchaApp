import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import DateTimePicker, { type DateTimePickerEvent } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

export interface ActivityDateRange {
  fromDate: string | null;
  toDate: string | null;
}

type DateEndpoint = 'fromDate' | 'toDate';

interface ActivityDateRangeFilterProps {
  value: ActivityDateRange;
  onChange: (value: ActivityDateRange) => void;
}

function toDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function parseDateKey(value: string | null) {
  if (!value) return new Date();
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function formatDate(value: string | null) {
  if (!value) return null;
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

export function ActivityDateRangeFilter({ value, onChange }: ActivityDateRangeFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeEndpoint, setActiveEndpoint] = useState<DateEndpoint | null>(null);
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const labelColor = isDark ? '#E2E8F0' : '#10234D';
  const surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#334155' : '#D8E2FF';
  const fromLabel = formatDate(value.fromDate) ?? 'Desde';
  const toLabel = formatDate(value.toDate) ?? 'Hasta';
  const datePickerValue = activeEndpoint ? parseDateKey(value[activeEndpoint]) : new Date();

  const handleDateChange = (event: DateTimePickerEvent, date?: Date) => {
    if (event.type === 'dismissed') {
      setActiveEndpoint(null);
      return;
    }

    if (!date || !activeEndpoint) {
      if (Platform.OS !== 'ios') setActiveEndpoint(null);
      return;
    }

    const dateKey = toDateKey(date);
    if (activeEndpoint === 'fromDate') {
      onChange({
        fromDate: dateKey,
        toDate: value.toDate && value.toDate < dateKey ? null : value.toDate,
      });
    } else {
      onChange({
        fromDate: value.fromDate && value.fromDate > dateKey ? null : value.fromDate,
        toDate: dateKey,
      });
    }

    if (Platform.OS !== 'ios') setActiveEndpoint(null);
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: labelColor }]}>Rango de fechas</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Filtrar por fechas: ${fromLabel} a ${toLabel}`}
        onPress={() => setIsOpen(true)}
        style={[styles.selector, { backgroundColor: surfaceColor, borderColor }]}
      >
        <IconSymbol name="calendar" size={20} color={tintColor} />
        <Text numberOfLines={1} style={[styles.selectorText, { color: labelColor }]}>
          {fromLabel} – {toLabel}
        </Text>
        <IconSymbol name="chevron.down" size={20} color={tintColor} />
      </Pressable>

      <Modal
        transparent
        visible={isOpen}
        animationType="fade"
        onRequestClose={() => {
          setIsOpen(false);
          setActiveEndpoint(null);
        }}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar selección de fechas"
            onPress={() => {
              setIsOpen(false);
              setActiveEndpoint(null);
            }}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.modalCard, { backgroundColor: surfaceColor, borderColor }]}>
            <Text style={[styles.modalTitle, { color: labelColor }]}>Selecciona el rango</Text>
            <View style={styles.endpointRow}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setActiveEndpoint('fromDate')}
                style={[
                  styles.endpointButton,
                  { borderColor: activeEndpoint === 'fromDate' ? tintColor : borderColor },
                ]}
              >
                <Text style={[styles.endpointCaption, { color: labelColor }]}>Desde</Text>
                <Text style={[styles.endpointValue, { color: labelColor }]}>
                  {formatDate(value.fromDate) ?? 'Seleccionar'}
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => setActiveEndpoint('toDate')}
                style={[
                  styles.endpointButton,
                  { borderColor: activeEndpoint === 'toDate' ? tintColor : borderColor },
                ]}
              >
                <Text style={[styles.endpointCaption, { color: labelColor }]}>Hasta</Text>
                <Text style={[styles.endpointValue, { color: labelColor }]}>
                  {formatDate(value.toDate) ?? 'Seleccionar'}
                </Text>
              </Pressable>
            </View>

            {activeEndpoint ? (
              <DateTimePicker
                value={datePickerValue}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
              />
            ) : null}

            <View style={styles.modalActions}>
              {(value.fromDate || value.toDate) && (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => onChange({ fromDate: null, toDate: null })}
                  style={styles.clearButton}
                >
                  <Text style={[styles.clearText, { color: tintColor }]}>Limpiar fechas</Text>
                </Pressable>
              )}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setIsOpen(false);
                  setActiveEndpoint(null);
                }}
                style={styles.closeButton}
              >
                <Text style={styles.closeText}>Cerrar</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1.2,
    minWidth: 0,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  selector: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 24,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  selectorText: {
    flex: 1,
    fontSize: 13,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  modalCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 18,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 14,
  },
  endpointRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 8,
  },
  endpointButton: {
    flex: 1,
    minHeight: 58,
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
  },
  endpointCaption: {
    fontSize: 12,
    marginBottom: 2,
  },
  endpointValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  modalActions: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  clearButton: {
    paddingVertical: 8,
    paddingRight: 12,
  },
  clearText: {
    fontSize: 14,
    fontWeight: '600',
  },
  closeButton: {
    backgroundColor: '#0B57D0',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  closeText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
});
