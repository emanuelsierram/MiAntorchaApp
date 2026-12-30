import type { IconSymbolName } from '@/components/atoms/icon-symbol';
import { IconSymbol } from '@/components/atoms/icon-symbol';
import { ThemedText } from '@/components/atoms/themed-text';
import { ActivityTypeIcon } from '@/components/molecules/actividades/activity-type-icon';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { Pressable, StyleSheet, View } from 'react-native';

interface ActivityCardProps {
  title: string;
  iconName: IconSymbolName;
  iconUrl?: string | null;
  isCompleted: boolean;
  onPress: () => void;
}

export function ActivityCard({ title, iconName, iconUrl, isCompleted, onPress }: ActivityCardProps) {
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const iconColor = isCompleted ? '#15803D' : tintColor;
  const mutedColor = '#94A3B8';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Ver actividad: ${title}`}
      onPress={onPress}
      style={({ pressed }) => [
        styles.cardContainer,
        {
          backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
          borderColor: isDark ? '#334155' : '#F3F4F6',
          opacity: pressed ? 0.86 : 1,
        },
      ]}
    >
      <View style={[styles.iconContainer, { backgroundColor: isDark ? '#0F172A' : '#EFF6FF' }]}>
        <ActivityTypeIcon
          icono={iconUrl}
          fallbackIconName={iconName}
          size={26}
          color={iconColor}
        />
      </View>
      <ThemedText style={styles.title} type="default">
        {title}
      </ThemedText>
      <IconSymbol name="chevron.right" size={18} color={mutedColor} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 8,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
  },
});
