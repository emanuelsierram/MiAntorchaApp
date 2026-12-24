import { Banner } from '@/components/molecules/actividades/banner';
import { ActivityHistoryPreview } from '@/components/organisms/actividades/activity-history-preview';
import { AddActivityForm } from '@/components/organisms/actividades/add-activity-form';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { ThemedView } from '@/components/themed-view';
import { ActivityHistoryItem } from '@/src/constants/activities';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ComponentRef, useRef } from 'react';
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

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="light" />
      <View style={[styles.header, { backgroundColor: tintColor }]}>
        <TopNavBar
          title="Actividades"
          showLeftIcon
          showMenuIcon={true}
          onLeftIconPress={() => router.back()}
        />
      </View>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Banner onAddActivity={() => scrollRef.current?.scrollToEnd({ animated: true })} />
        <AddActivityForm />
        <ActivityHistoryPreview activities={PREVIEW_ACTIVITIES} />
      </ScrollView>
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
