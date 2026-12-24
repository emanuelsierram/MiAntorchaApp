import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

export type StatusToastVariant = 'success' | 'error';

interface StatusToastProps {
  title?: string;
  message: string;
  variant: StatusToastVariant;
  top: number;
  duration?: number;
  onDismiss: () => void;
  presentation?: 'default' | 'torch';
}

export function StatusToast({
  title,
  message,
  variant,
  top,
  duration = 5000,
  onDismiss,
  presentation = 'default',
}: StatusToastProps) {
  const [progress] = useState(() => new Animated.Value(1));
  const { width: screenWidth } = useWindowDimensions();
  const isTorchToast = presentation === 'torch';
  const color = variant === 'error' ? '#B91C1C' : '#15803D';

  useEffect(() => {
    progress.setValue(1);
    const animation = Animated.timing(progress, {
      toValue: 0,
      duration,
      useNativeDriver: false,
    });
    animation.start();

    const timeout = setTimeout(onDismiss, duration);
    return () => {
      clearTimeout(timeout);
      animation.stop();
    };
  }, [duration, onDismiss, progress]);

  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        isTorchToast && styles.torchToast,
        {
          backgroundColor: variant === 'error' ? '#FEF2F2' : '#F0FDF4',
          borderColor: color,
          top,
          ...(isTorchToast
            ? { left: 12, right: undefined, width: Math.min(176, screenWidth * 0.44) }
            : {}),
        },
      ]}
    >
      {!isTorchToast && title ? <Text style={[styles.title, { color }]}>{title}</Text> : null}
      <Text style={isTorchToast ? styles.torchMessage : styles.message}>{message}</Text>
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              backgroundColor: color,
              width: progress.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: 16,
    right: 16,
    zIndex: 1000,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 20,
  },
  torchToast: {
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 7,
  },
  title: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 4,
  },
  message: {
    color: '#334155',
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 10,
  },
  torchMessage: {
    color: '#334155',
    fontSize: 12,
    fontWeight: '600',
    lineHeight: 16,
    marginBottom: 8,
  },
  progressTrack: {
    height: 3,
    overflow: 'hidden',
    borderRadius: 2,
    backgroundColor: 'rgba(100, 116, 139, 0.2)',
  },
  progressFill: {
    height: '100%',
  },
});
