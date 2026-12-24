import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface StudyLessonDateFieldProps {
  value: string;
  error?: string;
  onPress: () => void;
}

export function StudyLessonDateField({ value, error, onPress }: StudyLessonDateFieldProps) {
  const isDark = useColorScheme() === 'dark';
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: isDark ? '#ECEDEE' : '#334155' }]}>
        Registra la fecha de realización de la lección.
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={value ? `Fecha de la lección: ${value}` : 'Seleccionar fecha de la lección'}
        onPress={onPress}
        style={[
          styles.input,
          {
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            borderColor: error ? '#B91C1C' : (isDark ? '#334155' : '#E2E8F0'),
          },
        ]}
      >
        <Text style={[styles.value, { color: value ? textColor : iconColor }]}>
          {value || 'dd/mm/aaaa'}
        </Text>
        <IconSymbol name="calendar" size={22} color={iconColor} />
      </Pressable>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 10,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 15,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  value: {
    fontSize: 15,
  },
  error: {
    color: '#B91C1C',
    fontSize: 12,
    marginTop: 5,
  },
});
