import LottieView, { type LottieViewProps } from 'lottie-react-native';
import { StyleSheet } from 'react-native';

import type { TorchLevel } from '@/src/types/torch';

interface TorchFlameProps {
  level: TorchLevel;
}

interface TorchLevelVisual {
  animation: LottieViewProps['source'];
  width: number;
  height: number;
}

const FIRE_ANIMATION = require('@/assets/animations/fire.json');

const TORCH_LEVEL_VISUALS: Record<TorchLevel, TorchLevelVisual> = {
  0: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  1: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  2: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  3: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  4: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  5: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  6: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  7: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  8: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  9: { animation: FIRE_ANIMATION, width: 240, height: 240 },
  10: { animation: FIRE_ANIMATION, width: 240, height: 240 },
};

export function TorchFlame({ level }: TorchFlameProps) {
  const visual = TORCH_LEVEL_VISUALS[level];

  return (
    <LottieView
      source={visual.animation}
      autoPlay
      loop
      style={[styles.flame, { width: visual.width, height: visual.height }]}
    />
  );
}

const styles = StyleSheet.create({
  flame: {
    position: 'absolute',
    top: -235,
  },
});
