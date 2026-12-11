import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

const MAX_OBSERVATION_LENGTH = 200;

interface StudyLessonObservationFieldProps {
  value: string;
  onChangeText: (value: string) => void;
}

export function StudyLessonObservationField({ value, onChangeText }: StudyLessonObservationFieldProps) {
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const textColor = useThemeColor({}, 'text');
  const iconColor = useThemeColor({}, 'icon');

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <IconSymbol name="text.bubble.fill" size={18} color={tintColor} />
        <Text style={[styles.label, { color: textColor }]}>Observación</Text>
      </View>
      <TextInput
        accessibilityLabel="Observación de la lección"
        style={[
          styles.input,
          {
            backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
            borderColor: isDark ? '#334155' : '#E2E8F0',
            color: textColor,
          },
        ]}
        placeholder="Escribe alguna observación (opcional)..."
        placeholderTextColor={iconColor}
        value={value}
        onChangeText={onChangeText}
        maxLength={MAX_OBSERVATION_LENGTH}
        multiline
        textAlignVertical="top"
      />
      <Text style={[styles.counter, { color: iconColor }]}>{value.length}/{MAX_OBSERVATION_LENGTH}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    minHeight: 94,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 14,
  },
  counter: {
    fontSize: 12,
    textAlign: 'right',
    marginTop: 3,
  },
});
