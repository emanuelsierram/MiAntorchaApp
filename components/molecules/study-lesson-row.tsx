import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

interface StudyLessonRowProps {
  lesson: number;
  date: string;
  observation: string;
  onPress: () => void;
}

export function StudyLessonRow({ lesson, date, observation, onPress }: StudyLessonRowProps) {
  const isDark = useColorScheme() === 'dark';
  const textColor = isDark ? '#E2E8F0' : '#1E3A70';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Abrir lección ${lesson}`}
      onPress={onPress}
      style={[styles.row, { borderBottomColor: isDark ? '#334155' : '#E8EEF8' }]}
    >
      <Text style={[styles.lesson, { color: textColor }]}>{lesson}</Text>
      <Text style={[styles.date, { color: textColor }]} numberOfLines={1}>{date}</Text>
      <Text style={[styles.observation, { color: textColor }]} numberOfLines={1}>{observation}</Text>
      <IconSymbol name="chevron.right" size={20} color={isDark ? '#94A3B8' : '#64748B'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 10,
    gap: 8,
  },
  lesson: {
    flex: 0.65,
    fontSize: 14,
  },
  date: {
    flex: 1.15,
    fontSize: 14,
  },
  observation: {
    flex: 1.35,
    fontSize: 14,
  },
});
