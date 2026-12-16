import { useThemeColor } from '@/src/hooks/use-theme-color';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

interface LoadingOverlayProps {
  visible: boolean;
  accessibilityLabel: string;
}

export function LoadingOverlay({ visible, accessibilityLabel }: LoadingOverlayProps) {
  const tintColor = useThemeColor({}, 'tint');
  if (!visible) return null;

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      style={styles.overlay}
    >
      <View style={styles.loaderCard}>
        <ActivityIndicator color={tintColor} size="large" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loaderCard: {
    width: 88,
    height: 88,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
