import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

export type ActivityStatusFilterValue = 'TODOS' | 'HECHO' | 'POR_HACER' | 'EN_PROCESO';

const STATUS_OPTIONS: { value: ActivityStatusFilterValue; label: string }[] = [
  { value: 'TODOS', label: 'Todos' },
  { value: 'HECHO', label: 'Realizado' },
  { value: 'POR_HACER', label: 'Pendiente' },
  { value: 'EN_PROCESO', label: 'En Proceso' },
];

interface ActivityStatusFilterProps {
  value: ActivityStatusFilterValue;
  onChange: (value: ActivityStatusFilterValue) => void;
}

export function ActivityStatusFilter({ value, onChange }: ActivityStatusFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const labelColor = isDark ? '#E2E8F0' : '#10234D';
  const surfaceColor = isDark ? '#0F172A' : '#FFFFFF';
  const borderColor = isDark ? '#334155' : '#D8E2FF';
  const selectedLabel = STATUS_OPTIONS.find((option) => option.value === value)?.label ?? 'Todos';

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: labelColor }]}>Estado</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Filtrar por estado: ${selectedLabel}`}
        onPress={() => setIsOpen(true)}
        style={[styles.selector, { backgroundColor: surfaceColor, borderColor }]}
      >
        <Text numberOfLines={1} style={[styles.selectorText, { color: labelColor }]}>
          {selectedLabel}
        </Text>
        <IconSymbol name="chevron.down" size={20} color={tintColor} />
      </Pressable>

      <Modal
        transparent
        visible={isOpen}
        animationType="fade"
        onRequestClose={() => setIsOpen(false)}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setIsOpen(false)}>
          <View style={[styles.optionsCard, { backgroundColor: surfaceColor, borderColor }]}>
            {STATUS_OPTIONS.map((option) => {
              const isSelected = option.value === value;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: isSelected }}
                  onPress={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  style={styles.option}
                >
                  <Text style={[styles.optionText, { color: labelColor }]}>
                    {option.label}
                  </Text>
                  {isSelected && <IconSymbol name="checkmark" size={20} color={tintColor} />}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 0.9,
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
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  selectorText: {
    flex: 1,
    fontSize: 14,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 28,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  optionsCard: {
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  option: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#CBD5E1',
  },
  optionText: {
    fontSize: 15,
  },
});
