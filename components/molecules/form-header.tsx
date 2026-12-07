import { CircularIcon } from '@/components/atoms/circular-icon';
import { ThemedText } from '@/components/atoms/themed-text';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import React from 'react';
import { StyleSheet, View } from 'react-native';

interface FormHeaderProps {
  action?: React.ReactNode;
  title?: string;
}

export function FormHeader({ action, title = 'Agregar un estudio bíblico' }: FormHeaderProps) {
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
      {action ? <View style={styles.action}>{action}</View> : null}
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
  },
  action: {
    marginLeft: 'auto',
  },
});
