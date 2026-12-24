import { Banner } from '@/components/molecules/actividades/banner';
import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import { StatusToast } from '@/components/molecules/status-toast';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import { ActivityHistoryPreview } from '@/components/organisms/actividades/activity-history-preview';
import { AddActivityForm } from '@/components/organisms/actividades/add-activity-form';
import type { ActivityFormData } from '@/components/organisms/actividades/add-activity-form';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { ThemedView } from '@/components/themed-view';
import type { ActivityHistoryItem } from '@/src/constants/activities';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { ActividadesService } from '@/src/services/actividades.service';
import { useFocusEffect, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ComponentRef, useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function ActivitiesScreen() {
  const router = useRouter();
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const tintColor = useThemeColor({}, 'tint');
  const [activities, setActivities] = useState<ActivityHistoryItem[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [topNavBarHeight, setTopNavBarHeight] = useState(0);
  const [notification, setNotification] = useState<{
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null>(null);
  const dismissNotification = useCallback(() => setNotification(null), []);

  useFocusEffect(
    useCallback(() => {
      let isFocused = true;
      const controller = new AbortController();
      const cachedActivities = ActividadesService.getCachedMine();

      if (cachedActivities) {
        setActivities(cachedActivities);
        setIsLoadingHistory(false);
        return () => {
          isFocused = false;
          controller.abort();
        };
      }

      setIsLoadingHistory(true);
      void ActividadesService.getMine(controller.signal)
        .then((records) => {
          if (isFocused) setActivities(records);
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
        setActivities(await ActividadesService.getMine());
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

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="light" />
      <View style={[styles.header, { backgroundColor: tintColor }]}>
        <View onLayout={(event) => setTopNavBarHeight(event.nativeEvent.layout.height)}>
          <TopNavBar
            title="Actividades"
            showLeftIcon
            showMenuIcon={true}
            onLeftIconPress={() => router.back()}
          />
        </View>
      </View>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Banner onAddActivity={() => scrollRef.current?.scrollToEnd({ animated: true })} />
        <AddActivityForm onSubmit={handleAddActivity} />
        <ActivityHistoryPreview activities={activities} />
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
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 28,
  },
});
