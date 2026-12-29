import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

const WEEKDAYS = [
  { value: 0, label: 'Dom' },
  { value: 1, label: 'Lun' },
  { value: 2, label: 'Mar' },
  { value: 3, label: 'Mié' },
  { value: 4, label: 'Jue' },
  { value: 5, label: 'Vie' },
  { value: 6, label: 'Sáb' },
];

interface ActivityWeekdayFilterProps {
  value: number[];
  onChange: (value: number[]) => void;
}

export function ActivityWeekdayFilter({ value, onChange }: ActivityWeekdayFilterProps) {
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const labelColor = isDark ? '#E2E8F0' : '#10234D';
  const borderColor = isDark ? '#334155' : '#D8E2FF';

  const toggleWeekday = (weekday: number) => {
    onChange(
      value.includes(weekday)
        ? value.filter((selected) => selected !== weekday)
        : [...value, weekday],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: labelColor }]}>Días de la semana</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: value.length === 0 }}
          onPress={() => onChange([])}
          style={[
            styles.chip,
            value.length === 0
              ? { backgroundColor: tintColor, borderColor: tintColor }
              : { backgroundColor: 'transparent', borderColor },
          ]}
        >
          <Text style={[styles.chipText, { color: value.length === 0 ? '#FFFFFF' : labelColor }]}>
            Todos
          </Text>
        </Pressable>
        {WEEKDAYS.map((weekday) => {
          const isSelected = value.includes(weekday.value);
          return (
            <Pressable
              key={weekday.value}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              onPress={() => toggleWeekday(weekday.value)}
              style={[
                styles.chip,
                isSelected
                  ? { backgroundColor: tintColor, borderColor: tintColor }
                  : { backgroundColor: 'transparent', borderColor },
              ]}
            >
              <Text style={[styles.chipText, { color: isSelected ? '#FFFFFF' : labelColor }]}>
                {weekday.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  chipRow: {
    gap: 7,
  },
  chip: {
    minWidth: 42,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 11,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
