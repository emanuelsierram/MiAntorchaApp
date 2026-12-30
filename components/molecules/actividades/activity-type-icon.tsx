import { IconSymbol } from '@/components/atoms/icon-symbol';
import { Image } from 'expo-image';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useState } from 'react';
import type { IconSymbolName } from '@/components/atoms/icon-symbol';

interface ActivityTypeIconProps {
  icono?: string | null;
  isLoading?: boolean;
  fallbackIconName: IconSymbolName;
  size: number;
  color: string;
}

export function ActivityTypeIcon({
  icono,
  isLoading = false,
  fallbackIconName,
  size,
  color,
}: ActivityTypeIconProps) {
  const [failedIconUrl, setFailedIconUrl] = useState<string | null>(null);
  const [loadedIconUrl, setLoadedIconUrl] = useState<string | null>(null);

  if (isLoading) {
    return <ActivityIndicator color={color} size="small" />;
  }

  if (icono && failedIconUrl !== icono) {
    const isImageLoaded = loadedIconUrl === icono;

    return (
      <View style={[styles.imageContainer, { width: size, height: size }]}>
        <Image
          cachePolicy="disk"
          contentFit="contain"
          onError={() => {
            if (__DEV__) {
              console.warn('[ActivityTypeIcon] No se pudo cargar el icono del tipo de actividad.');
            }
            setFailedIconUrl(icono);
          }}
          onLoad={() => setLoadedIconUrl(icono)}
          source={{ uri: icono }}
          style={[
            styles.image,
            { width: size, height: size, opacity: isImageLoaded ? 1 : 0 },
          ]}
        />
        {!isImageLoaded && <ActivityIndicator color={color} size="small" />}
      </View>
    );
  }

  return <IconSymbol name={fallbackIconName} size={size} color={color} />;
}

const styles = StyleSheet.create({
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    position: 'absolute',
  },
});
