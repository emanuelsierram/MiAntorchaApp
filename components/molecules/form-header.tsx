import { CircularIcon } from '@/components/atoms/circular-icon';
import { IconSymbol } from '@/components/atoms/icon-symbol';
import { ThemedText } from '@/components/atoms/themed-text';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import React from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface FormHeaderProps {
  title?: string;
  actionIconName?: React.ComponentProps<typeof IconSymbol>['name'];
  actionAccessibilityLabel?: string;
  onActionPress?: () => void;
}

export function FormHeader({
  title = 'Agregar un estudio bíblico',
  actionIconName,
  actionAccessibilityLabel = 'Editar',
  onActionPress,
}: FormHeaderProps) {
  const tintColor = useThemeColor({}, 'tint');

  return (
    <View style={styles.container}>
      <CircularIcon
        name="book.fill"
        size={18}
        iconColor="#FFFFFF"
        backgroundColor={tintColor}
        style={styles.icon}
      />
      <ThemedText style={styles.titleText}>{title}</ThemedText>
      {actionIconName ? (
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={actionAccessibilityLabel}
          disabled={!onActionPress}
          onPress={onActionPress}
          style={[styles.actionButton, { backgroundColor: `${tintColor}14` }]}
        >
          <IconSymbol name={actionIconName} size={20} color={tintColor} />
        </TouchableOpacity>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  icon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    marginRight: 12,
  },
  titleText: {
    fontSize: 16,
    fontWeight: 'bold',
    flex: 1,
  },
  actionButton: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
