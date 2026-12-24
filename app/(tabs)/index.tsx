import LottieView from 'lottie-react-native';
import { useState } from 'react';
import { Image, StatusBar, StyleSheet, View } from 'react-native';

import { TorchFlame } from '@/components/atoms/torch-flame';
import { StatusToast } from '@/components/molecules/status-toast';
import { GoalItem } from '@/components/organisms/antorcha/goals-list';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { ActivityItem } from '@/components/organisms/actividades/weekly-activities-list';
import { TorchBottomSheet } from '@/components/templates/antorcha/torch-bottom-sheet';
import { ThemedView } from '@/components/themed-view';

import { useTorch } from '@/src/hooks/use-torch';

export default function HomeScreen() {
  const {
    torch,
    errorMessage,
    dismissError,
    levelUpNotice,
    dismissLevelUpNotice,
  } = useTorch();

  const [activities, setActivities] = useState<ActivityItem[]>([
    { id: 'act-1', dayName: 'Domingo', dayShort: 'DOM', title: 'Visitar un enfermo', isCompleted: true },
    { id: 'act-2', dayName: 'Domingo', dayShort: 'DOM', title: 'Visitar un enfermo', isCompleted: true },
    { id: 'act-3', dayName: 'Domingo', dayShort: 'DOM', title: 'Visitar un enfermo', isCompleted: true },
    { id: 'act-4', dayName: 'Lunes', dayShort: 'LUN', title: 'Repartir literaturas', isCompleted: false },
    { id: 'act-5', dayName: 'Miércoles', dayShort: 'MIÉ', title: 'Estudio bíblico', isCompleted: false },
  ]);

  const [goals] = useState<GoalItem[]>([
    { id: 'goal-1', title: 'Estudios Bíblicos completados', iconName: 'book.circle', currentValue: 1, totalValue: 5 },
    { id: 'goal-2', title: 'Visitas a amigos de esperanza', iconName: 'person.2.fill', currentValue: 3, totalValue: 5 },
    { id: 'goal-3', title: 'Visitas a amigos de esperanza', iconName: 'person.2.fill', currentValue: 3, totalValue: 5 },
  ]);

  const handleToggleActivity = (id: string) => {
    setActivities((prev) => prev.map((act) => act.id === id ? { ...act, isCompleted: !act.isCompleted } : act));
  };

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
        onToggleActivity={handleToggleActivity}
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