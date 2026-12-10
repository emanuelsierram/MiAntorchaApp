import { IconSymbol } from '@/components/atoms/icon-symbol';
import { ThemedText } from '@/components/atoms/themed-text';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface SectionHeaderProps {
  title: string;
  iconName: React.ComponentProps<typeof IconSymbol>['name'];
  rightIconName?: React.ComponentProps<typeof IconSymbol>['name'];
  rightIconColor?: string;
  rightIconBackgroundColor?: string;
  onRightIconPress?: () => void;
}

export function SectionHeader({
  title,
  iconName,
  rightIconName,
  rightIconColor,
  rightIconBackgroundColor,
  onRightIconPress,
}: SectionHeaderProps) {
  const tintColor = useThemeColor({}, 'tint');
  const resolvedRightIconColor = rightIconColor ?? tintColor;

  return (
    <View style={styles.container}>
      <View style={[styles.iconBox, { backgroundColor: tintColor }]}>
        <IconSymbol name={iconName} size={20} color="#FFFFFF" />
      </View>
      
      <ThemedText type="subtitle" style={styles.title}>
        {title}
      </ThemedText>
      
      {rightIconName && (
        <TouchableOpacity
          accessibilityRole="button"
          onPress={onRightIconPress}
          disabled={!onRightIconPress}
          style={[styles.rightIcon, { backgroundColor: rightIconBackgroundColor ?? 'transparent' }]}
        >
          <IconSymbol name={rightIconName} size={22} color={resolvedRightIconColor} />
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontSize: 18,
  },
  rightIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  }
});