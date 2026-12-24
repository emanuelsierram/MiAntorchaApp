import { Banner } from '@/components/molecules/actividades/banner';
import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import { StatusToast } from '@/components/molecules/status-toast';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import { ActivityHistoryPreview } from '@/components/organisms/actividades/activity-history-preview';
import { AddActivityForm } from '@/components/organisms/actividades/add-activity-form';
import type { ActivityFormData } from '@/components/organisms/actividades/add-activity-form';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { ThemedView } from '@/components/themed-view';
import { ActivityHistoryItem } from '@/src/constants/activities';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { ActividadesService } from '@/src/services/actividades.service';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ComponentRef, useCallback, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

const PREVIEW_ACTIVITIES: ActivityHistoryItem[] = [
  {
    id: 2,
    idUsuario: 'usuario-demo',
    idTipoActividad: 1,
    codigoTipoActividad: 'PREDICACION_CALLE',
    nombreTipoActividad: 'Predicación pública en la calle',
    descripcionOtro: null,
    estado: 'HECHO',
    fechaRealizacion: '2026-11-19',
    informarObra: false,
    observaciones: null,
  },
  {
    id: 3,
    idUsuario: 'usuario-demo',
    idTipoActividad: 2,
    codigoTipoActividad: 'PREDICACION_GRUPO_PEQUENO',
    nombreTipoActividad: 'Predicación en un grupo pequeño',
    descripcionOtro: null,
    estado: 'HECHO',
    fechaRealizacion: '2026-11-17',
    informarObra: false,
    observaciones: null,
  },
  {
    id: 4,
    idUsuario: 'usuario-demo',
    idTipoActividad: 3,
    codigoTipoActividad: 'VISITA_AMIGO_ESPERANZA',
    nombreTipoActividad: 'Visitar un amigo de esperanza',
    descripcionOtro: null,
    estado: 'HECHO',
    fechaRealizacion: '2026-11-14',
    informarObra: false,
    observaciones: null,
  },
  {
    id: 5,
    idUsuario: 'usuario-demo',
    idTipoActividad: 4,
    codigoTipoActividad: 'REPARTIR_LITERATURAS',
    nombreTipoActividad: 'Repartir literaturas',
    descripcionOtro: null,
    estado: 'HECHO',
    fechaRealizacion: '2026-11-12',
    informarObra: false,
    observaciones: null,
  },
  {
    id: 6,
    idUsuario: 'usuario-demo',
    idTipoActividad: 5,
    codigoTipoActividad: 'HABLAR_DE_CRISTO',
    nombreTipoActividad: 'Hablar de Cristo',
    descripcionOtro: null,
    estado: 'HECHO',
    fechaRealizacion: '2026-11-09',
    informarObra: false,
    observaciones: null,
  },
];

export default function ActivitiesScreen() {
  const router = useRouter();
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const tintColor = useThemeColor({}, 'tint');
  const [isAddingActivity, setIsAddingActivity] = useState(false);
  const [topNavBarHeight, setTopNavBarHeight] = useState(0);
  const [notification, setNotification] = useState<{
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null>(null);
  const dismissNotification = useCallback(() => setNotification(null), []);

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
        <ActivityHistoryPreview activities={PREVIEW_ACTIVITIES} />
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
        visible={isAddingActivity}
        accessibilityLabel="Registrando actividad"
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
