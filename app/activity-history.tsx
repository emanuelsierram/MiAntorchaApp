import { ActivityHistoryTemplate } from '@/components/templates/actividades/activity-history-template';
import type { ActivityDateRange } from '@/components/molecules/actividades/activity-date-range-filter';
import type { ActivityStatusFilterValue } from '@/components/molecules/actividades/activity-status-filter';
import {
  attachActivityTypeIcons,
  type ActivityHistoryItem,
} from '@/src/constants/activities';
import { ActividadesService } from '@/src/services/actividades.service';
import { SessionService } from '@/src/services/session.service';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { Alert } from 'react-native';
import type { StatusToastVariant } from '@/components/molecules/status-toast';

function getWeekday(date: string) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day).getDay();
}

export default function ActivityHistoryScreen() {
  const router = useRouter();
  const [activities, setActivities] = useState<ActivityHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingActivityTypes, setIsLoadingActivityTypes] = useState(true);
  const [deletingActivityId, setDeletingActivityId] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<ActivityStatusFilterValue>('TODOS');
  const [dateRange, setDateRange] = useState<ActivityDateRange>({
    fromDate: null,
    toDate: null,
  });
  const [weekdays, setWeekdays] = useState<number[]>([]);
  const [notification, setNotification] = useState<{
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null>(null);

  useFocusEffect(
    useCallback(() => {
      let isFocused = true;
      const controller = new AbortController();
      const loadActivities = async () => {
        const token = await SessionService.getToken();
        if (!isFocused || controller.signal.aborted) return;
        if (!token) {
          setIsLoading(false);
          setIsLoadingActivityTypes(false);
          return;
        }

        const cachedActivities = ActividadesService.getCachedMine();
        const cachedActivityTypes = ActividadesService.getCachedTypes();
        let resolvedActivityTypes = cachedActivityTypes ?? [];
        if (cachedActivities !== null) {
          setActivities(attachActivityTypeIcons(cachedActivities, resolvedActivityTypes));
        }
        setIsLoadingActivityTypes(cachedActivityTypes === null);
        void ActividadesService.getTypes(controller.signal)
          .then((types) => {
            resolvedActivityTypes = types;
            if (isFocused) {
              setActivities((current) => attachActivityTypeIcons(current, types));
            }
          })
          .catch((error: unknown) => {
            if (!controller.signal.aborted) {
              console.error('[ActivityHistoryScreen] Error al cargar los iconos de tipos de actividad:', error);
            }
            resolvedActivityTypes = [];
            if (isFocused) setActivities((current) => attachActivityTypeIcons(current, []));
            return [];
          })
          .finally(() => {
            if (isFocused) setIsLoadingActivityTypes(false);
          });

        if (cachedActivities !== null) {
          setIsLoading(false);
          return;
        }

        setIsLoading(true);
        void ActividadesService.getMine(controller.signal)
          .then((records) => {
            if (isFocused) {
              setActivities(attachActivityTypeIcons(records, resolvedActivityTypes));
            }
          })
          .catch((error: unknown) => {
            if (!isFocused || controller.signal.aborted) return;
            console.error('[ActivityHistoryScreen] Error al cargar actividades:', error);
            setNotification({
              title: 'No se pudieron cargar las actividades',
              message: error instanceof Error ? error.message : 'Intenta nuevamente.',
              variant: 'error',
            });
          })
          .finally(() => {
            if (isFocused) setIsLoading(false);
          });
      };

      void loadActivities().catch((error: unknown) => {
        if (!isFocused || controller.signal.aborted) return;
        console.error('[ActivityHistoryScreen] Error al validar la sesión para actividades:', error);
        setIsLoading(false);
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

  const deleteActivity = useCallback(async (activity: ActivityHistoryItem) => {
    setDeletingActivityId(activity.id);
    setNotification(null);
    try {
      await ActividadesService.remove(activity.id);
      setActivities((current) => current.filter((item) => item.id !== activity.id));
      setNotification({
        title: 'Actividad eliminada',
        message: 'La actividad se eliminó correctamente.',
        variant: 'success',
      });
    } catch (error) {
      console.error('[ActivityHistoryScreen] Error al eliminar actividad:', error);
      setNotification({
        title: 'No se pudo eliminar la actividad',
        message: error instanceof Error ? error.message : 'Intenta nuevamente.',
        variant: 'error',
      });
    } finally {
      setDeletingActivityId(null);
    }
  }, []);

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

  const confirmDelete = useCallback((activity: ActivityHistoryItem) => {
    Alert.alert(
      'Eliminar actividad',
      `¿Deseas eliminar "${activity.nombreTipoActividad}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => { void deleteActivity(activity); },
        },
      ],
    );
  }, [deleteActivity]);

  const filteredActivities = useMemo(() => activities
    .filter((activity) => {
      if (statusFilter !== 'TODOS' && activity.estado !== statusFilter) return false;
      if (dateRange.fromDate && activity.fechaRealizacion < dateRange.fromDate) return false;
      if (dateRange.toDate && activity.fechaRealizacion > dateRange.toDate) return false;
      if (weekdays.length > 0 && !weekdays.includes(getWeekday(activity.fechaRealizacion))) {
        return false;
      }
      return true;
    })
    .sort((first, second) =>
      second.fechaRealizacion.localeCompare(first.fechaRealizacion) ||
      second.id - first.id,
    ), [activities, dateRange, statusFilter, weekdays]);

  return (
    <ActivityHistoryTemplate
      activities={filteredActivities}
      statusFilter={statusFilter}
      dateRange={dateRange}
      weekdays={weekdays}
      isLoading={isLoading}
      isLoadingIcons={isLoadingActivityTypes}
      deletingActivityId={deletingActivityId}
      notification={notification}
      onStatusChange={setStatusFilter}
      onDateRangeChange={setDateRange}
      onWeekdaysChange={setWeekdays}
      onDelete={confirmDelete}
      onActivityUpdated={handleActivityUpdated}
      onBack={() => router.back()}
      onDismissNotification={() => setNotification(null)}
    />
  );
}
