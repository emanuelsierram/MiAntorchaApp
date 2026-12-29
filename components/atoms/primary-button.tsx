import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import {
  Animated,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  ViewStyle,
} from 'react-native';

interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  iconName?: React.ComponentProps<typeof IconSymbol>['name'];
  progress?: Animated.Value;
  progressColor?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export function PrimaryButton({
  title,
  onPress,
  disabled = false,
  iconName,
  progress,
  progressColor = '#60A5FA',
  style,
  textStyle,
}: PrimaryButtonProps) {
  const tintColor = useThemeColor({}, 'tint');

  return (
    <Pressable
      accessibilityLabel={title}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: tintColor,
          opacity: disabled ? (progress ? 1 : 0.6) : pressed ? 0.85 : 1,
        },
        style,
      ]}
    >
      {progress ? (
        <Animated.View
          pointerEvents="none"
          style={[
            styles.progressFill,
            {
              backgroundColor: progressColor,
              width: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      ) : null}
      <Text style={[styles.text, textStyle]}>{title}</Text>
      {iconName ? <IconSymbol name={iconName} size={19} color="#FFFFFF" style={styles.icon} /> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 54,
    borderRadius: 15,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    overflow: 'hidden',
  },
  text: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    zIndex: 1,
  },
  icon: {
    zIndex: 1,
  },
  progressFill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
  },
});
