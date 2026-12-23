import LottieView, { type LottieViewProps } from 'lottie-react-native';
import { StyleSheet } from 'react-native';

import type { TorchLevel } from '@/src/types/torch';

interface TorchFlameProps {
  level: TorchLevel;
  progress: number;
}

interface TorchLevelVisual {
  animation: LottieViewProps['source'] | null;
  width: number;
  height: number;
  opacity?: number;
  top?: number;
  marginLeft?: number;
}

type TorchHalfLevel = `${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9}.5`;
type TorchLevelVisualKey = TorchLevel | TorchHalfLevel;

const FIRE_ANIMATION = require('@/assets/animations/fire.json');
const SMOKE_ANIMATION = require('@/assets/animations/Smoke.json');
const FLAME_ANIMATION = require('@/assets/animations/Flame - Streak.json');
const FIRE_ANIMATION_3 = require('@/assets/animations/Fire3.json');
const FLAME_ANIMATION_4 = require('@/assets/animations/Flame4.json');

const TORCH_LEVEL_VISUALS: Record<TorchLevelVisualKey, TorchLevelVisual> = {
  //Smoke animations for levels
  0: { animation: null, width: 0, height: 0 },
  '0.5': { animation: SMOKE_ANIMATION, width: 80, height: 80, opacity: 0.4, top: -85 },

  1:  { animation: SMOKE_ANIMATION, width: 100, height: 100, opacity: 0.6, top: -100 },
  '1.5': { animation: SMOKE_ANIMATION, width: 150, height: 150, opacity: 0.8, top: -145 },

  2: { animation: SMOKE_ANIMATION, width: 200, height: 200, opacity: 1, top: -190 },
  '2.5': { animation: SMOKE_ANIMATION, width: 300, height: 300, opacity: 1, top: -270 },

  //Fire animations for levels 3 to 10
  3: { animation: FLAME_ANIMATION, width: 50, height: 50, opacity: 0.8, top: -55, marginLeft: 10 },
  '3.5': { animation: FLAME_ANIMATION, width: 75, height: 75, opacity: 1, top: -80, marginLeft: 8 },

  4: { animation: FLAME_ANIMATION, width: 100, height: 100, opacity: 1, top: -100, marginLeft: 8 },
  '4.5':  { animation: FLAME_ANIMATION, width: 135, height: 135, opacity: 1, top: -130, marginLeft: 8 },

  5:  { animation: FIRE_ANIMATION_3, width: 120, height: 120, opacity: 1, top: -112, marginLeft: 8 },
  '5.5': { animation: FIRE_ANIMATION_3, width: 145, height: 145, opacity: 1, top: -134, marginLeft: 8 },

  6: { animation: FIRE_ANIMATION_3, width: 195, height: 195, opacity: 1, top: -173, marginLeft: 8 },
  '6.5':  { animation: FIRE_ANIMATION_3, width: 215, height: 215, opacity: 1, top: -190, marginLeft: 8 },

  7: { animation: FLAME_ANIMATION_4, width: 215, height: 215, opacity: 1, top: -187, marginLeft: 8 },
  '7.5':  { animation: FLAME_ANIMATION_4, width: 245, height: 245, opacity: 1, top: -210, marginLeft: 8 },

  8:{ animation: FLAME_ANIMATION_4, width: 300, height: 300, opacity: 1, top: -250, marginLeft: 8 },
  '8.5': { animation: FLAME_ANIMATION_4, width: 300, height: 300, opacity: 1, top: -256, marginLeft: 8 },

  9: { animation: FIRE_ANIMATION, width: 210, height: 210, top: -220 },
  '9.5': { animation: FIRE_ANIMATION, width: 240, height: 240, top: -247},
  10: { animation: FIRE_ANIMATION, width: 290, height: 290, top: -287},
};

export function TorchFlame({ level, progress }: TorchFlameProps) {
  const halfLevel = `${level}.5` as TorchHalfLevel;
  const visual = progress >= 50 && level < 10
    ? TORCH_LEVEL_VISUALS[halfLevel]
    : TORCH_LEVEL_VISUALS[level];

  if (visual.animation === null) {
    return null;
  }

  return (
    <LottieView
      source={visual.animation}
      autoPlay
      loop
      style={[
        styles.flame,
        {
          width: visual.width,
          height: visual.height,
          opacity: visual.opacity ?? 1,
          marginLeft: visual.marginLeft ?? 0,
          top: visual.top ?? -235,
        },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  flame: {
    position: 'absolute',
    top: -235,
  },
});
