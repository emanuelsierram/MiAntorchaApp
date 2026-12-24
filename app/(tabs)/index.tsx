import LottieView from 'lottie-react-native';
import { useCallback, useState } from 'react';
import { Image, StatusBar, StyleSheet, View } from 'react-native';

import { TorchFlame } from '@/components/atoms/torch-flame';
import { StatusToast } from '@/components/molecules/status-toast';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import { GoalItem } from '@/components/organisms/antorcha/goals-list';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import type {
  ActivityItem,
  ActivityTaskUpdate,
} from '@/components/organisms/actividades/weekly-activities-list';
import { TorchBottomSheet } from '@/components/templates/antorcha/torch-bottom-sheet';
import { ThemedView } from '@/components/themed-view';
import { ACTIVITY_TYPE_ICONS } from '@/src/constants/activities';
import type { ActivityHistoryItem } from '@/src/constants/activities';
import { ActividadesService } from '@/src/services/actividades.service';
import { useFocusEffect } from 'expo-router';
import { useTorch } from '@/src/hooks/use-torch';

const DAY_NAMES = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const DAY_SHORT_NAMES = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];

function getDateKey(date: Date) {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function getUpcomingActivities(activities: ActivityHistoryItem[], today = new Date()): ActivityItem[] {
  const nextSevenDays = new Map<string, { dayName: string; dayShort: string }>();

  for (let dayOffset = 1; dayOffset <= 7; dayOffset += 1) {
    const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset);
    const dayName = DAY_NAMES[date.getDay()];
    nextSevenDays.set(getDateKey(date), {
      dayName: dayName.charAt(0).toUpperCase() + dayName.slice(1),
      dayShort: DAY_SHORT_NAMES[date.getDay()],
    });
  }

  return activities
    .filter((activity) => nextSevenDays.has(activity.fechaRealizacion))
    .sort((left, right) => left.fechaRealizacion.localeCompare(right.fechaRealizacion))
    .flatMap((activity) => {
      const day = nextSevenDays.get(activity.fechaRealizacion);
      if (!day) return [];

      return [{
          id: String(activity.id),
          idTipoActividad: activity.idTipoActividad,
          fechaRealizacion: activity.fechaRealizacion,
          dayName: day.dayName,
          dayShort: day.dayShort,
          nombreTipoActividad: activity.nombreTipoActividad,
          codigoTipoActividad: activity.codigoTipoActividad,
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
  const {
    torch,
    errorMessage,
    dismissError,
    levelUpNotice,
    dismissLevelUpNotice,
  } = useTorch();

  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [activitiesLoadError, setActivitiesLoadError] = useState<string | null>(null);
  const [activityUpdateNotice, setActivityUpdateNotice] = useState<{
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null>(null);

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

    setActivityUpdateNotice(null);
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
      setActivityUpdateNotice({
        title: 'Tarea completada',
        message: 'La actividad se completó correctamente.',
        variant: 'success',
      });
    } catch (error) {
      console.error('[HomeScreen] Error al completar actividad:', error);
      throw error;
    }
  };

  const dismissActivitiesLoadError = useCallback(() => setActivitiesLoadError(null), []);
  const dismissActivityUpdateNotice = useCallback(() => setActivityUpdateNotice(null), []);

  useFocusEffect(
    useCallback(() => {
      const controller = new AbortController();
      let isFocused = true;
      setActivitiesLoadError(null);

      void ActividadesService.getMine(controller.signal)
        .then((records) => {
          if (isFocused) setActivities(getUpcomingActivities(records));
        })
        .catch((error: unknown) => {
          if (!isFocused || controller.signal.aborted) return;
          console.error('[HomeScreen] Error al cargar actividades de la semana:', error);
          setActivitiesLoadError(
            error instanceof Error ? error.message : 'Intenta nuevamente más tarde.',
          );
        });

      return () => {
        isFocused = false;
        controller.abort();
      };
    }, []),
  );

  return (
    <ThemedView style={styles.mainContainer}>
      <StatusBar barStyle="light-content" />

      {/* 1. CAPA 1 (Fondo): LOTTIE ANIMADO */}
      <View style={styles.backgroundAnimationContainer} pointerEvents="none">
        <LottieView
          source={require('@/assets/animations/moon-night-sky.json')}
          autoPlay
          loop
          resizeMode="cover"
          style={styles.backgroundAnimation}
        />
      </View>

      {/* 2. CAPA 2 (Medio): COMPOSICIÓN DE LA ANTORCHA (Mango + Fuego) */}
      {/* pointerEvents="none" evita que la imagen bloquee los toques a la pantalla */}
      <View style={styles.torchWrapper} pointerEvents="none">
        <Image 
          source={require('@/assets/images/torch-handle.webp')} 
          style={styles.torchHandle}
          resizeMode="contain" 
        />
        
        <TorchFlame
          level={torch?.nivel ?? 0}
          progress={torch?.porcentajeProgreso ?? 0}
        />
      </View>
      
      {/* 3. CAPA 3 (Arriba): INTERFAZ DE USUARIO */}
      <TopNavBar 
        title=""
      />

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
          title={`¡Nivel ${levelUpNotice} alcanzado!`}
          message={`Felicidades, has alcanzado el nivel ${levelUpNotice}.`}
          variant="success"
          top={145}
          onDismiss={dismissLevelUpNotice}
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

      {activityUpdateNotice && (
        <StatusToast
          title={activityUpdateNotice.title}
          message={activityUpdateNotice.message}
          variant={activityUpdateNotice.variant}
          top={80}
          onDismiss={dismissActivityUpdateNotice}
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
  // Contenedor que agrupa el mango y el fuego
  torchWrapper: {
    position: 'absolute',
    alignSelf: 'center',
    bottom: '2%',
    alignItems: 'center', // Asegura que el fuego y el mango estén centrados entre sí
  },
  torchHandle: {
    width: 330,          // Tamaño ajustado para pantallas móviles reales
    height: 420,   
    top: -70, 
    marginLeft: 10     
  },
});