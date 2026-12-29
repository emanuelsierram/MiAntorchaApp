import { SectionHeader } from '@/components/molecules/section-header';
import { EmptyState } from '@/components/molecules/estudio/empty-state';
import { WeeklyActivitiesList } from '@/components/organisms/actividades/weekly-activities-list';
import type { ActivityItem, ActivityTaskUpdate } from '@/components/organisms/actividades/weekly-activities-list';
import { GoalItem, GoalsList } from '@/components/organisms/antorcha/goals-list';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
import { useMemo, useRef, useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';

interface TorchBottomSheetProps {
  activities: ActivityItem[];
  goals: GoalItem[];
  onCompleteActivity: (id: string, update: ActivityTaskUpdate) => Promise<void>;
}

export function TorchBottomSheet({ activities, goals, onCompleteActivity }: TorchBottomSheetProps) {
  const bottomSheetRef = useRef<BottomSheet>(null);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const sheetBg = isDark ? '#1E293B' : '#FFFFFF';
  const separatorBg = isDark ? '#334155' : '#F3F4F6';
  const hasPendingActivities = activities.some((activity) => !activity.isCompleted);
  
  // Guardamos en qué posición está el canguro.
  const [currentSheetIndex, setCurrentSheetIndex] = useState(1);

  // Índices: 0 -> '7%' (minimizado), 1 -> '35%' (normal), 2 -> '95%' (expandido)
  const snapPoints = useMemo(() => ['5%', '40%', '95%'], []);

  // FUNCIÓN NUEVA: Qué hacer al tocar la píldora
  const handleToggleSheet = () => {
    if (currentSheetIndex === 0) {
      // Si está minimizado (0), súbelo al 35% (1)
      bottomSheetRef.current?.snapToIndex(1);
    } else {
      // Si está arriba (1 o 2), bájalo al 7% (0)
      bottomSheetRef.current?.snapToIndex(0);
    }
  };

  const renderHandle = () => (
    <TouchableOpacity 
      activeOpacity={0.7} 
      onPress={handleToggleSheet} 
      style={styles.handleContainer}
    >
      <View style={styles.dragIndicator} />
    </TouchableOpacity>
  );

  return (
    <BottomSheet
      ref={bottomSheetRef}
      index={1}
      snapPoints={snapPoints}
      handleComponent={renderHandle}
      backgroundStyle={[styles.sheetBackground, { backgroundColor: sheetBg }]}
      // EVENTO NUEVO: Escucha cuando el usuario lo desliza con el dedo y actualiza nuestro estado
      onChange={(index) => setCurrentSheetIndex(index)}
    >
      <BottomSheetScrollView 
        contentContainerStyle={styles.contentContainer} 
        showsVerticalScrollIndicator={false}
      >
        <SectionHeader title="Actividades de la semana" iconName="calendar" />
        <View style={styles.sectionContent}>
          {hasPendingActivities ? (
            <WeeklyActivitiesList activities={activities} onCompleteActivity={onCompleteActivity} />
          ) : (
            <EmptyState
              title="Sin actividades programadas"
              subtitle="No tienes actividades programadas para esta semana."
              iconName="calendar"
              compact
            />
          )}
        </View>

        <View style={[styles.separator, { backgroundColor: separatorBg }]} />

        <SectionHeader title="Metas propuestas" iconName="target" />
        <View style={styles.sectionContent}>
          <GoalsList goals={goals} />
        </View>

      </BottomSheetScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  sheetBackground: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 10,
  },
  // Hacemos el área táctil un poco más grande para facilitar el toque del usuario
  handleContainer: {
    alignItems: 'center',
    paddingVertical: 16, 
    paddingHorizontal: 20,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#9CA3AF',
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  sectionContent: {
    paddingLeft: 4,
  },
  separator: {
    height: 1,
    marginVertical: 24,
  }
});