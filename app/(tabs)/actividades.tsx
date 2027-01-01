import { Banner } from '@/components/molecules/actividades/banner';
import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import { StatusToast } from '@/components/molecules/status-toast';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import { ActivityHistoryPreview } from '@/components/organisms/actividades/activity-history-preview';
import { AddActivityForm } from '@/components/organisms/actividades/add-activity-form';
import type { ActivityFormData } from '@/components/organisms/actividades/add-activity-form';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import {
  attachActivityTypeIcons,
  type ActivityHistoryItem,
  type ActivityType,
} from '@/src/constants/activities';
import { Colors } from '@/src/constants/theme';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { ActividadesService } from '@/src/services/actividades.service';
import { EventoService, type Evento } from '@/src/services/evento.service';
import { SessionService } from '@/src/services/session.service';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, View } from 'react-native';

export default function ActivitiesScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? 'light';
  const tintColor = Colors[colorScheme].tint;
  const isDark = colorScheme === 'dark';
  const screenBg = isDark ? '#0F172A' : '#F8FAFC';
  const [activities, setActivities] = useState<ActivityHistoryItem[]>([]);
  const [activityTypes, setActivityTypes] = useState<ActivityType[]>([]);
  const [evento, setEvento] = useState<Evento | null>(null);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isLoadingActivityTypes, setIsLoadingActivityTypes] = useState(true);
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [topNavBarHeight, setTopNavBarHeight] = useState(0);
  const [notification, setNotification] = useState<{
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null>(null);
  const dismissNotification = useCallback(() => setNotification(null), []);

  const handleActivityUpdated = useCallback((updatedActivity: ActivityHistoryItem) => {
    setActivities((current) =>
      current.map((activity) => activity.id === updatedActivity.id
        ? { ...updatedActivity, icono: activity.icono }
        : activity),
    );
    setNotification({
      title: 'Actividad actualizada',
      message: 'Los cambios se guardaron correctamente.',
      variant: 'success',
    });
  }, []);

  useFocusEffect(
    useCallback(() => {
      let isFocused = true;
      const controller = new AbortController();
      setEvento(null);
      void EventoService.get(controller.signal)
        .then((loadedEvento) => {
          if (isFocused) setEvento(loadedEvento);
        })
        .catch((error: unknown) => {
          if (!isFocused || controller.signal.aborted) return;
          console.error('[ActivitiesScreen] Error al cargar el evento:', error);
          setNotification({
            title: 'No se pudo cargar el evento',
            message: error instanceof Error ? error.message : 'Intenta nuevamente.',
            variant: 'error',
          });
        });

      const loadActivities = async () => {
        const token = await SessionService.getToken();
        if (!isFocused || controller.signal.aborted) return;
        if (!token) {
          setIsLoadingHistory(false);
          setIsLoadingActivityTypes(false);
          return;
        }

        const cachedActivities = ActividadesService.getCachedMine();
        const cachedActivityTypes = ActividadesService.getCachedTypes();
        let resolvedActivityTypes = cachedActivityTypes ?? [];
        setActivityTypes(resolvedActivityTypes);
        setIsLoadingActivityTypes(cachedActivityTypes === null);
        void ActividadesService.getTypes(controller.signal)
          .then((types) => {
            resolvedActivityTypes = types;
            if (isFocused) {
              setActivityTypes(types);
              setActivities((current) => attachActivityTypeIcons(current, types));
            }
            return types;
          })
          .catch((error: unknown) => {
            if (!controller.signal.aborted) {
              console.error('[ActivitiesScreen] Error al cargar los iconos de tipos de actividad:', error);
            }
            resolvedActivityTypes = [];
            if (isFocused) {
              setActivityTypes([]);
              setActivities((current) => attachActivityTypeIcons(current, []));
            }
            return [];
          })
          .finally(() => {
            if (isFocused) setIsLoadingActivityTypes(false);
          });

        if (cachedActivities) {
          setActivities(attachActivityTypeIcons(cachedActivities, resolvedActivityTypes));
          setIsLoadingHistory(false);
          return;
        }

        setIsLoadingHistory(true);
        void ActividadesService.getMine(controller.signal)
          .then((records) => {
            if (isFocused) {
              setActivities(attachActivityTypeIcons(records, resolvedActivityTypes));
            }
          })
          .catch((error: unknown) => {
            if (!isFocused || controller.signal.aborted) return;
            console.error('[ActivitiesScreen] Error al cargar el historial:', error);
            setNotification({
              title: 'No se pudo cargar el historial',
              message: error instanceof Error ? error.message : 'Intenta nuevamente.',
              variant: 'error',
            });
          })
          .finally(() => {
            if (isFocused) setIsLoadingHistory(false);
          });
      };

      void loadActivities().catch((error: unknown) => {
        if (!isFocused || controller.signal.aborted) return;
        console.error('[ActivitiesScreen] Error al validar la sesión para actividades:', error);
        setIsLoadingHistory(false);
        setIsLoadingActivityTypes(false);
        setNotification({
          title: 'No se pudo validar la sesión',
          message: error instanceof Error ? error.message : 'Intenta nuevamente.',
          variant: 'error',
        });
      });

      return () => {
        isFocused = false;
        controller.abort();
      };
    }, []),
  );

  const handleAddActivity = async (data: ActivityFormData): Promise<boolean> => {
    setNotification(null);
    setIsAddingActivity(true);
    try {
      await ActividadesService.create({
        idTipoActividad: data.tipoActividadId,
        descripcionOtro: data.descripcionOtro ?? null,
        fechaRealizacion: data.fechaRealizacion,
        informarObra: false,
        observaciones: null,
      });
      try {
        setActivities(attachActivityTypeIcons(
          await ActividadesService.getMine(),
          activityTypes,
        ));
      } catch (error) {
        console.error('[ActivitiesScreen] Actividad registrada, pero no se pudo actualizar el historial:', error);
        setNotification({
          title: 'Actividad registrada',
          message: 'No se pudo actualizar el historial en este momento.',
          variant: 'error',
        });
        return true;
      }

      setNotification({
        title: 'Actividad registrada',
        message: 'La actividad se registró correctamente.',
        variant: 'success',
      });
      return true;
    } catch (error) {
      console.error('[ActivitiesScreen] Error al registrar actividad:', error);
      setNotification({
        title: 'No se pudo registrar la actividad',
        message: error instanceof Error ? error.message : 'Intenta nuevamente.',
        variant: 'error',
      });
      return false;
    } finally {
      setIsAddingActivity(false);
    }
  };

  const handleAddEventActivity = async () => {
    if (!evento) return;

    setNotification(null);
    setIsAddingActivity(true);
    try {
      const activityId = await ActividadesService.create({
        idTipoActividad: evento.idTipoActividad,
        descripcionOtro: evento.descripcionOtro,
        fechaRealizacion: evento.fechaRealizacion,
        informarObra: false,
        observaciones: null,
      });
      router.replace({
        pathname: '/(tabs)',
        params: {
          eventActivityAdded: 'true',
          eventActivityId: String(activityId),
        },
      });
    } catch (error) {
      console.error('[ActivitiesScreen] Error al registrar la actividad del evento:', error);
      setNotification({
        title: 'No se pudo agregar la actividad',
        message: error instanceof Error ? error.message : 'Intenta nuevamente.',
        variant: 'error',
      });
    } finally {
      setIsAddingActivity(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: screenBg }]}>
      <StatusBar barStyle="light-content" />
      <View
        onLayout={(event) => setTopNavBarHeight(event.nativeEvent.layout.height)}
        style={[styles.headerContainer, { backgroundColor: tintColor }]}
      >
        <TopNavBar title="Actividades" />
      </View>
      <ScrollView
        style={[styles.bodyScroll, { backgroundColor: screenBg }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {evento && <Banner evento={evento} onAddActivity={handleAddEventActivity} />}
        <AddActivityForm onSubmit={handleAddActivity} />
        <ActivityHistoryPreview
          activities={activities}
          isLoadingIcons={isLoadingActivityTypes}
          onActivityUpdated={handleActivityUpdated}
          onViewAll={() => router.push('/activity-history')}
        />
      </ScrollView>
      {notification && topNavBarHeight > 0 && (
        <StatusToast
          title={notification.title}
          message={notification.message}
          variant={notification.variant}
          top={topNavBarHeight + 8}
          onDismiss={dismissNotification}
        />
      )}
      <LoadingOverlay
        visible={isAddingActivity || isLoadingHistory}
        accessibilityLabel={isAddingActivity ? 'Registrando actividad' : 'Cargando historial'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerContainer: {
    paddingBottom: 24,
  },
  bodyScroll: {
    flex: 1,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -24,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 40,
  },
});
