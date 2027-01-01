import LottieView from 'lottie-react-native';
import { useCallback, useState } from 'react';
import { Image, Pressable, StatusBar, StyleSheet, View } from 'react-native';

import { TorchFlame } from '@/components/atoms/torch-flame';
import { StatusToast } from '@/components/molecules/status-toast';
import type {
  ActivityItem,
  ActivityTaskUpdate,
} from '@/components/organisms/actividades/weekly-activities-list';
import { GoalItem } from '@/components/organisms/antorcha/goals-list';
import { TorchDetailsOverlay } from '@/components/organisms/antorcha/torch-details-overlay';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { TorchBottomSheet } from '@/components/templates/antorcha/torch-bottom-sheet';
import { ThemedView } from '@/components/themed-view';
import {
  ACTIVITY_TYPE_ICONS,
  attachActivityTypeIcons,
  type ActivityHistoryItem,
} from '@/src/constants/activities';
import { useTorch } from '@/src/hooks/use-torch';
import { ActividadesService } from '@/src/services/actividades.service';
import { SessionService } from '@/src/services/session.service';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';

const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DAY_SHORT_NAMES = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
const MONTH_SHORT_NAMES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

function getDateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function getUpcomingActivities(
  activities: ActivityHistoryItem[],
  today = new Date(),
  featuredActivityId?: string,
): ActivityItem[] {
  const visibleDays = new Map<string, { dayName: string; dayShort: string }>();

  for (let dayOffset = 0; dayOffset <= 7; dayOffset += 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset);
    const dayName = DAY_NAMES[date.getDay()];
    visibleDays.set(getDateKey(date), {
      dayName: dayName.charAt(0).toUpperCase() + dayName.slice(1),
      dayShort: DAY_SHORT_NAMES[date.getDay()],
    });
  }

  return activities
    .filter((activity) =>
      visibleDays.has(activity.fechaRealizacion) || String(activity.id) === featuredActivityId,
    )
    .sort((left, right) => left.fechaRealizacion.localeCompare(right.fechaRealizacion))
    .flatMap((activity) => {
      let day = visibleDays.get(activity.fechaRealizacion);
      if (!day && String(activity.id) === featuredActivityId) {
        const date = new Date(`${activity.fechaRealizacion}T00:00:00`);
        day = {
          dayName: `${date.getDate()} ${MONTH_SHORT_NAMES[date.getMonth()]}`,
          dayShort: DAY_SHORT_NAMES[date.getDay()],
        };
      }
      if (!day) return [];

      return [{
          id: String(activity.id),
          idTipoActividad: activity.idTipoActividad,
          fechaRealizacion: activity.fechaRealizacion,
          dayName: day.dayName,
          dayShort: day.dayShort,
          nombreTipoActividad: activity.nombreTipoActividad,
          codigoTipoActividad: activity.codigoTipoActividad,
          icono: activity.icono,
          descripcionOtro: activity.descripcionOtro,
          observaciones: activity.observaciones,
          informarObra: activity.informarObra,
          iconName: ACTIVITY_TYPE_ICONS[activity.codigoTipoActividad] ?? 'list.bullet',
          title: activity.codigoTipoActividad === 'OTRO'
            ? activity.descripcionOtro?.trim() || activity.nombreTipoActividad
            : activity.nombreTipoActividad,
          isCompleted: activity.estado === 'HECHO',
        }];
    });
}

export default function HomeScreen() {
  const router = useRouter();
  const { eventActivityAdded, eventActivityId } = useLocalSearchParams<{
    eventActivityAdded?: string;
    eventActivityId?: string;
  }>();
  const {
    torch,
    errorMessage,
    dismissError,
    levelUpNotice,
    dismissLevelUpNotice,
  } = useTorch();

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [activitiesLoadError, setActivitiesLoadError] = useState<string | null>(null);
  const [isTorchDetailsVisible, setTorchDetailsVisible] = useState(false);

  const [goals] = useState<GoalItem[]>([
    { id: 'goal-1', title: 'Estudios Bíblicos completados', iconName: 'book.circle', currentValue: 1, totalValue: 5 },
    { id: 'goal-2', title: 'Visitas a amigos de esperanza', iconName: 'person.2.fill', currentValue: 3, totalValue: 5 },
    { id: 'goal-3', title: 'Visitas a amigos de esperanza', iconName: 'person.2.fill', currentValue: 3, totalValue: 5 },
  ]);

  const handleCompleteActivity = async (id: string, update: ActivityTaskUpdate) => {
    const activity = activities.find((item) => item.id === id);
    if (!activity) {
      throw new Error('No se encontró la actividad que se desea completar.');
    }

    const activityId = Number(activity.id);
    const normalizedPreviousObservations = activity.observaciones?.trim() || null;
    const detailsChanged =
      normalizedPreviousObservations !== update.observaciones ||
      activity.informarObra !== update.informarObra;

    try {
      if (detailsChanged) {
        await ActividadesService.update(activityId, {
          idTipoActividad: activity.idTipoActividad,
          descripcionOtro: activity.descripcionOtro,
          fechaRealizacion: activity.fechaRealizacion,
          informarObra: update.informarObra,
          observaciones: update.observaciones,
        });
      }

      await ActividadesService.markAsDone(activityId);
      setActivities((currentActivities) => currentActivities.map((item) =>
        item.id === id
          ? { ...item, ...update, isCompleted: true }
          : item,
      ));
    } catch (error) {
      console.error('[HomeScreen] Error al completar actividad:', error);
      throw error;
    }
  };

  const dismissActivitiesLoadError = useCallback(() => setActivitiesLoadError(null), []);

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      let isFocused = true;
      setActivitiesLoadError(null);

      const loadActivities = async () => {
        const token = await SessionService.getToken();
        if (!token || !isFocused || controller.signal.aborted) return;

        const cachedActivities = ActividadesService.getCachedMine();
        const activityTypesRequest = ActividadesService.getTypes(controller.signal)
          .catch((error: unknown) => {
            if (!controller.signal.aborted) {
              console.error('[HomeScreen] Error al cargar los iconos de tipos de actividad:', error);
            }
            return [];
          });
        const activitiesRequest = cachedActivities !== null
          ? Promise.resolve(cachedActivities)
          : ActividadesService.getMine(controller.signal);

        try {
          const [records, types] = await Promise.all([activitiesRequest, activityTypesRequest]);
          if (isFocused) {
            setActivities(getUpcomingActivities(
              attachActivityTypeIcons(records, types),
              new Date(),
              eventActivityId,
            ));
          }
        } catch (error: unknown) {
          if (!isFocused || controller.signal.aborted) return;
          console.error('[HomeScreen] Error al cargar actividades de la semana:', error);
          setActivitiesLoadError(
            error instanceof Error ? error.message : 'Intenta nuevamente más tarde.',
          );
        }
      };

      void loadActivities().catch((error: unknown) => {
        if (!isFocused || controller.signal.aborted) return;
        console.error('[HomeScreen] Error al verificar la sesión antes de cargar actividades:', error);
        setActivitiesLoadError(
          error instanceof Error ? error.message : 'No se pudo verificar la sesión.',
        );
      });

      return () => {
        isFocused = false;
        controller.abort();
      };
    }, [eventActivityId]),
  );

  return (
    <ThemedView style={styles.mainContainer}>
      <StatusBar barStyle="light-content" />

      {torch === null ? (
        <View style={styles.loadingAnimationContainer} pointerEvents="none">
          <LottieView
            source={require('@/assets/animations/Flame_Progress_Loading_Animation_v4.json')}
            autoPlay
            loop
            resizeMode="cover"
            style={styles.loadingAnimation}
          />
        </View>
      ) : (
        <>
          <View style={styles.backgroundAnimationContainer} pointerEvents="none">
            <LottieView
              source={require('@/assets/animations/moon-night-sky.json')}
              autoPlay
              loop
              resizeMode="cover"
              style={styles.backgroundAnimation}
            />
          </View>

          <View style={styles.torchWrapper} pointerEvents="none">
            <Image
              source={require('@/assets/images/torch-handle.webp')}
              style={styles.torchHandle}
              resizeMode="contain"
            />
            <TorchFlame
              level={torch.nivel}
              progress={torch.porcentajeProgreso ?? 0}
            />
          </View>
        </>
      )}

      {torch !== null && (
        <Pressable
          style={[styles.torchWrapper, styles.torchTapTarget]}
          hitSlop={torch.nivel > 0 ? { top: 300, left: 0, right: 0, bottom: 0 } : undefined}
          accessibilityRole="button"
          accessibilityLabel="Mostrar información de la antorcha"
          onPress={() => setTorchDetailsVisible(true)}
        />
      )}

      {/* 3. CAPA 3 (Arriba): INTERFAZ DE USUARIO */}
      <TopNavBar title="" />

      <TorchBottomSheet
        activities={activities}
        goals={goals}
        onCompleteActivity={handleCompleteActivity}
      />

      {errorMessage && (
        <StatusToast
          title="No se pudo actualizar la antorcha"
          message={errorMessage}
          variant="error"
          top={80}
          onDismiss={dismissError}
        />
      )}

      {levelUpNotice !== null && (
        <StatusToast
          message={`¡Nivel ${levelUpNotice} alcanzado!`}
          variant="success"
          top={80}
          onDismiss={dismissLevelUpNotice}
          presentation="torch"
        />
      )}

      {activitiesLoadError && (
        <StatusToast
          title="No se pudieron cargar las actividades"
          message={activitiesLoadError}
          variant="error"
          top={210}
          onDismiss={dismissActivitiesLoadError}
        />
      )}

      {eventActivityAdded === 'true' && (
        <StatusToast
          title="Actividad agregada"
          message="La actividad del evento se registró correctamente."
          variant="success"
          top={140}
          onDismiss={() => router.setParams({ eventActivityAdded: undefined })}
        />
      )}

      {torch !== null && isTorchDetailsVisible && (
        <TorchDetailsOverlay
          torch={torch}
          onClose={() => setTorchDetailsVisible(false)}
        />
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  backgroundAnimation: {
    flex: 1,
  },
  backgroundAnimationContainer: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 0,
  },
  loadingAnimationContainer: {
    ...StyleSheet.absoluteFill,
    zIndex: 0,
  },
  loadingAnimation: {
    width: '40%',
    height: '40%',
    alignSelf: 'center',
    transform: [{ translateY: 110 }],
  },
  // Contenedor que agrupa el mango y el fuego
  torchWrapper: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: '2%',
    alignItems: 'center', // Asegura que el fuego y el mango estén centrados entre sí
  },
  torchTapTarget: {
    width: 340,
    height: 420,
  },
  torchHandle: {
    width: 330,          // Tamaño ajustado para pantallas móviles reales
    height: 420,   
    top: -70, 
    marginLeft: 10     
  },
});