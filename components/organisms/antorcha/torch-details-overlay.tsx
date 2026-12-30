import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { IconSymbol } from '@/components/atoms/icon-symbol';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import type { TorchState } from '@/src/types/torch';

interface TorchDetailsOverlayProps {
  torch: TorchState;
  onClose: () => void;
}

export function TorchDetailsOverlay({ torch, onClose }: TorchDetailsOverlayProps) {
  const isDark = useColorScheme() === 'dark';
  const primaryColor = isDark ? '#1450B8' : '#0B449B';
  const textColor = isDark ? '#F8FAFC' : '#10234D';
  const mutedColor = isDark ? '#BFDBFE' : '#64748B';
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';
  const progress = Math.max(0, Math.min(100, torch.porcentajeProgreso ?? 0));
  const [failedIconUrl, setFailedIconUrl] = useState<string | null>(null);

  return (
    <View style={styles.overlay}>
      <BlurView
        intensity={42}
        tint={isDark ? 'dark' : 'light'}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        accessibilityLabel="Cerrar detalles de la antorcha"
        accessibilityRole="button"
        onPress={onClose}
        style={[StyleSheet.absoluteFill, styles.backdrop]}
      />

      <View style={styles.cardContainer} pointerEvents="box-none">
        <View style={[styles.card, { backgroundColor: cardColor }]}>
          <View style={styles.header}>
            <View style={[styles.headerAccent, { backgroundColor: primaryColor }]} />
            <Text style={[styles.eyebrow, { color: primaryColor }]}>MI ANTORCHA</Text>
            <Pressable
              accessibilityLabel="Cerrar detalles de la antorcha"
              accessibilityRole="button"
              onPress={onClose}
              style={[styles.closeButton, { backgroundColor: isDark ? '#334155' : '#EEF3FF' }]}
            >
              <IconSymbol name="xmark" size={20} color={textColor} />
            </Pressable>
          </View>

          <Text style={[styles.title, { color: textColor }]}>Tu progreso</Text>
          <Text style={[styles.levelNumber, { color: primaryColor }]}>
            Nivel: {torch.nivel}
          </Text>
          <View style={styles.levelDescriptionRow}>
            <View
              style={[
                styles.levelIconFrame,
                {
                  borderColor: isDark ? '#3B82F6' : '#B8CCF2',
                  backgroundColor: isDark ? '#0F172A' : '#F4F7FF',
                },
              ]}
            >
              {torch.icono !== null && failedIconUrl !== torch.icono ? (
                <Image
                  accessibilityLabel={`Ícono del nivel ${torch.nivel}`}
                  contentFit="contain"
                  onError={() => {
                    if (__DEV__) {
                      console.warn('[TorchDetailsOverlay] No se pudo cargar el ícono del nivel.');
                    }
                    setFailedIconUrl(torch.icono);
                  }}
                  source={{ uri: torch.icono }}
                  style={styles.levelIconImage}
                />
              ) : (
                <IconSymbol name="flame.fill" size={34} color={primaryColor} />
              )}
            </View>
            <Text style={[styles.levelDescription, { color: primaryColor }]}>
              {torch.descripcion}
            </Text>
          </View>

          <View
            style={[
              styles.pointsCard,
              {
                backgroundColor: isDark ? '#0F172A' : '#F4F7FF',
                borderColor: isDark ? '#334155' : '#E3EBFA',
              },
            ]}
          >
            <Text style={[styles.metricLabel, { color: mutedColor }]}>Puntos actuales</Text>
            <Text style={[styles.pointsValue, { color: primaryColor }]}>
              {(torch.totalPuntos ?? 0).toLocaleString('es-CO')}
            </Text>
          </View>

          <View style={styles.progressHeader}>
            <Text style={[styles.metricLabel, { color: textColor }]}>Progreso al siguiente nivel</Text>
            <Text style={[styles.progressValue, { color: primaryColor }]}>{progress.toFixed(0)}%</Text>
          </View>
          <View
            accessibilityLabel={`Progreso al siguiente nivel: ${progress.toFixed(0)} por ciento`}
            accessibilityRole="progressbar"
            accessibilityValue={{ min: 0, max: 100, now: progress }}
            style={[styles.progressTrack, { backgroundColor: isDark ? '#334155' : '#DCE6FA' }]}
          >
            <View style={[styles.progressFill, { width: `${progress}%`, backgroundColor: primaryColor }]} />
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 20,
    justifyContent: 'center',
  },
  backdrop: {
    backgroundColor: 'rgba(7, 21, 43, 0.18)',
  },
  cardContainer: {
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
    padding: 22,
    borderRadius: 26,
    shadowColor: '#07152B',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 18,
    elevation: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
  },
  headerAccent: {
    width: 8,
    height: 8,
    marginRight: 9,
    borderRadius: 4,
  },
  eyebrow: {
    flex: 1,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  closeButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 19,
  },
  title: {
    fontSize: 22,
    lineHeight: 28,
    fontWeight: '700',
  },
  levelNumber: {
    marginTop: 6,
    fontSize: 20,
    lineHeight: 30,
    fontWeight: '800',
  },
  levelDescriptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 10,
    marginTop: 10,
  },
  levelIconFrame: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 13,
  },
  levelIconImage: {
    width: 37,
    height: 37,
  },
  levelDescription: {
    flex: 1,
    fontSize: 19,
    lineHeight: 24,
    fontWeight: '700',
  },
  pointsCard: {
    marginTop: 20,
    padding: 16,
    borderWidth: 1,
    borderRadius: 18,
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  pointsValue: {
    marginTop: 4,
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '800',
  },
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
    marginBottom: 9,
  },
  progressValue: {
    fontSize: 14,
    fontWeight: '700',
  },
  progressTrack: {
    height: 8,
    overflow: 'hidden',
    borderRadius: 4,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
});
