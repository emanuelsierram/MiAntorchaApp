import { IconSymbol } from '@/components/atoms/icon-symbol';
import { ActionCard } from '@/components/molecules/action-card';
import { ActivityDetailModal } from '@/components/organisms/actividades/activity-detail-modal';
import { ACTIVITY_TYPE_ICONS } from '@/src/constants/activities';
import type { ActivityHistoryItem } from '@/src/constants/activities';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';

interface ActivityHistoryPreviewProps {
  activities: ActivityHistoryItem[];
  isLoadingIcons?: boolean;
  onActivityPress?: (activity: ActivityHistoryItem) => void;
  onActivityUpdated?: (activity: ActivityHistoryItem) => void;
  onViewAll?: () => void;
}

function formatActivityDate(date: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : date;
}

export function ActivityHistoryPreview({
  activities,
  isLoadingIcons = false,
  onActivityPress,
  onActivityUpdated,
  onViewAll,
}: ActivityHistoryPreviewProps) {
  const [selectedActivity, setSelectedActivity] = useState<ActivityHistoryItem | null>(null);
  const isDark = useColorScheme() === 'dark';
  const tintColor = useThemeColor({}, 'tint');
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';
  const borderColor = isDark ? '#334155' : '#EEF2FA';
  const textColor = isDark ? '#F8FAFC' : '#10234D';
  const iconBackgroundColor = isDark ? '#1E3A8A' : '#E5EFFF';
  const previewActivities = activities
    .filter((activity) => activity.estado === 'HECHO')
    .sort((first, second) => second.fechaRealizacion.localeCompare(first.fechaRealizacion))
    .slice(0, 5);

  return (
    <View style={[styles.container, { backgroundColor: cardColor, borderColor }]}>
      <View style={styles.header}>
        <View style={styles.headerTitle}>
          <IconSymbol name="history" size={26} color={tintColor} />
          <Text style={[styles.title, { color: textColor }]}>Historial de actividades</Text>
        </View>
        <Pressable
          accessibilityLabel="Ver todas las actividades, próximamente"
          accessibilityRole="button"
          accessibilityState={{ disabled: !onViewAll }}
          disabled={!onViewAll}
          onPress={onViewAll}
          style={styles.viewAllButton}
        >
          <Text style={[styles.viewAllText, { color: tintColor }]}>Ver todas</Text>
          <IconSymbol name="chevron.right" size={20} color={tintColor} />
        </Pressable>
      </View>

      {previewActivities.length > 0 ? (
        <View>
          {previewActivities.map((activity) => (
            <ActionCard
              key={activity.id}
              title={activity.nombreTipoActividad}
              subtitle={formatActivityDate(activity.fechaRealizacion)}
              subtitleIconName="calendar"
              leftIconName={ACTIVITY_TYPE_ICONS[activity.codigoTipoActividad] ?? 'list.bullet'}
              leftIconUrl={activity.icono}
              isLeftIconLoading={isLoadingIcons}
              iconColor={tintColor}
              iconBgColor={iconBackgroundColor}
              flat
              onPress={() => {
                setSelectedActivity(activity);
                onActivityPress?.(activity);
              }}
              showArrow={true}
            />
          ))}
        </View>
      ) : (
        <Text style={[styles.emptyText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
          Aún no tienes actividades realizadas.
        </Text>
      )}
      {selectedActivity && (
        <ActivityDetailModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onSaved={onActivityUpdated}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 16,
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 10,
    shadowColor: '#173A72',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  headerTitle: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  title: {
    flexShrink: 1,
    fontSize: 17,
    fontWeight: '700',
  },
  viewAllButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    paddingLeft: 8,
    paddingVertical: 6,
  },
  viewAllText: {
    fontSize: 14,
    fontWeight: '700',
  },
  emptyText: {
    paddingVertical: 18,
    textAlign: 'center',
    fontSize: 14,
  },
});
