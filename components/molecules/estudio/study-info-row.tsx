import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

interface StudyInfoRowProps {
  iconName: React.ComponentProps<typeof IconSymbol>['name'];
  label: string;
  value: string;
  editable?: boolean;
  isEditing?: boolean;
  onChangeText?: (value: string) => void;
  onPress?: () => void;
}

export function StudyInfoRow({
  iconName,
  label,
  value,
  editable = false,
  isEditing = false,
  onChangeText,
  onPress,
}: StudyInfoRowProps) {
  const isDark = useColorScheme() === 'dark';
  const valueColor = isEditing && !editable
    ? (isDark ? '#94A3B8' : '#9CA3AF')
    : (isDark ? '#BFDBFE' : '#2563EB');

  return (
    <View style={[styles.container, { borderBottomColor: isDark ? '#334155' : '#E8EEF8' }]}>
      <IconSymbol
        name={iconName}
        size={21}
        color={isDark ? '#94A3B8' : '#64748B'}
        style={styles.icon}
      />
      <View style={styles.content}>
        <Text style={[styles.label, { color: isDark ? '#E2E8F0' : '#1E3A70' }]}>{label}</Text>
        {editable && onPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={label}
            onPress={onPress}
            style={[
              styles.input,
              {
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                borderColor: isDark ? '#475569' : '#CBD5E1',
                justifyContent: 'center',
              },
            ]}
          >
            <Text style={{ color: valueColor }}>{value}</Text>
          </Pressable>
        ) : editable ? (
          <TextInput
            accessibilityLabel={label}
            value={value}
            onChangeText={onChangeText}
            style={[
              styles.input,
              {
                color: valueColor,
                backgroundColor: isDark ? '#0F172A' : '#FFFFFF',
                borderColor: isDark ? '#475569' : '#CBD5E1',
              },
            ]}
          />
        ) : (
          <Text style={[styles.value, { color: valueColor }]}>{value}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 66,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 10,
  },
  icon: {
    width: 52,
    marginLeft: 8,
  },
  content: {
    flex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  value: {
    fontSize: 15,
    lineHeight: 21,
  },
  input: {
    minHeight: 42,
    paddingHorizontal: 12,
    fontSize: 15,
    lineHeight: 21,
    borderWidth: 1,
    borderRadius: 10,
  },
});
