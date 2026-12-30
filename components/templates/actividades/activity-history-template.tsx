import { IconSymbol } from '@/components/atoms/icon-symbol';
import { ActionCard } from '@/components/molecules/action-card';
import type { ActivityDateRange } from '@/components/molecules/actividades/activity-date-range-filter';
import type { ActivityStatusFilterValue } from '@/components/molecules/actividades/activity-status-filter';
import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import { StatusToast } from '@/components/molecules/status-toast';
import { ActivityDetailModal } from '@/components/organisms/actividades/activity-detail-modal';
import { ActivityHistoryFilters } from '@/components/organisms/actividades/activity-history-filters';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import type { ActivityHistoryItem } from '@/src/constants/activities';
import { ACTIVITY_TYPE_ICONS } from '@/src/constants/activities';
import { Colors } from '@/src/constants/theme';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

interface ActivityHistoryTemplateProps {
  activities: ActivityHistoryItem[];
  statusFilter: ActivityStatusFilterValue;
  dateRange: ActivityDateRange;
  weekdays: number[];
  isLoading: boolean;
  isLoadingIcons: boolean;
  deletingActivityId: number | null;
  notification: {
    title: string;
    message: string;
    variant: StatusToastVariant;
  } | null;
  onStatusChange: (value: ActivityStatusFilterValue) => void;
  onDateRangeChange: (value: ActivityDateRange) => void;
  onWeekdaysChange: (value: number[]) => void;
  onDelete: (activity: ActivityHistoryItem) => void;
  onActivityUpdated: (activity: ActivityHistoryItem) => void;
  onBack: () => void;
  onDismissNotification: () => void;
}

const STATUS_PRESENTATION: Record<string, { label: string; color: string; background: string; icon: 'checkmark' | 'clock.fill' | 'repeat' }> = {
  HECHO: { label: 'Realizado', color: '#15803D', background: '#DCFCE7', icon: 'checkmark' },
  POR_HACER: { label: 'Pendiente', color: '#1D4ED8', background: '#DBEAFE', icon: 'clock.fill' },
  EN_PROCESO: { label: 'En Proceso', color: '#B45309', background: '#FEF3C7', icon: 'repeat' },
};

function formatActivityDate(value: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

export function ActivityHistoryTemplate({
  activities,
  statusFilter,
  dateRange,
  weekdays,
  isLoading,
  isLoadingIcons,
  deletingActivityId,
  notification,
  onStatusChange,
  onDateRangeChange,
  onWeekdaysChange,
  onDelete,
  onActivityUpdated,
  onBack,
  onDismissNotification,
}: ActivityHistoryTemplateProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const isDark = colorScheme === 'dark';
  const tintColor = Colors[colorScheme].tint;
  const screenBg = isDark ? '#0F172A' : '#F8FAFC';
  const [headerHeight, setHeaderHeight] = useState(0);
  const [selectedActivity, setSelectedActivity] = useState<ActivityHistoryItem | null>(null);
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';
  const borderColor = isDark ? '#334155' : '#E6ECFA';
  const orderedActivities = [
    ...activities.filter((activity) => activity.estado === 'EN_PROCESO'),
    ...activities
      .filter((activity) => activity.estado === 'POR_HACER')
      .sort((first, second) => first.fechaRealizacion.localeCompare(second.fechaRealizacion)),
    ...activities
      .filter((activity) => activity.estado === 'HECHO')
      .sort((first, second) => second.fechaRealizacion.localeCompare(first.fechaRealizacion)),
    ...activities.filter(
      (activity) => !['EN_PROCESO', 'POR_HACER', 'HECHO'].includes(activity.estado),
    ),
  ];

  return (
    <View style={[styles.container, { backgroundColor: screenBg }]}>
      <StatusBar barStyle="light-content" />
      <View
        onLayout={(event) => setHeaderHeight(event.nativeEvent.layout.height)}
        style={[styles.headerContainer, { backgroundColor: tintColor }]}
      >
        <TopNavBar
          title="Historial de actividades"
          showLeftIcon
          showMenuIcon={false}
          onLeftIconPress={onBack}
        />
      </View>

      <ScrollView
        style={[styles.bodyScroll, { backgroundColor: screenBg }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <ActivityHistoryFilters
          status={statusFilter}
          dateRange={dateRange}
          weekdays={weekdays}
          onStatusChange={onStatusChange}
          onDateRangeChange={onDateRangeChange}
          onWeekdaysChange={onWeekdaysChange}
        />

        <Text style={[styles.countLabel, { color: isDark ? '#94A3B8' : '#71809D' }]}>
          Mostrando {activities.length} {activities.length === 1 ? 'actividad' : 'actividades'}
        </Text>

        {orderedActivities.length > 0 ? orderedActivities.map((activity) => {
          const status = STATUS_PRESENTATION[activity.estado] ?? {
            label: activity.estado,
            color: isDark ? '#CBD5E1' : '#475569',
            background: isDark ? '#334155' : '#F1F5F9',
            icon: 'repeat' as const,
          };
          const title = activity.codigoTipoActividad === 'OTRO'
            ? activity.descripcionOtro?.trim() || activity.nombreTipoActividad
            : activity.nombreTipoActividad;
          const isDeleting = deletingActivityId === activity.id;

          return (
            <View
              key={activity.id}
              style={[styles.activityRow, { backgroundColor: cardColor, borderColor }]}
            >
              <ActionCard
                title={title}
                subtitle={formatActivityDate(activity.fechaRealizacion)}
                subtitleIconName="calendar"
                leftIconName={ACTIVITY_TYPE_ICONS[activity.codigoTipoActividad] ?? 'list.bullet'}
                leftIconUrl={activity.icono}
                isLeftIconLoading={isLoadingIcons}
                iconColor={tintColor}
                iconBgColor={isDark ? '#1E3A8A' : '#E5EFFF'}
                flat
                onPress={() => setSelectedActivity(activity)}
                showArrow={false}
                style={styles.activityAction}
              />
              <View style={[styles.statusBadge, { backgroundColor: status.background }]}>
                <IconSymbol name={status.icon} size={15} color={status.color} />
                <Text numberOfLines={1} style={[styles.statusText, { color: status.color }]}>
                  {status.label}
                </Text>
              </View>
              <View style={[styles.divider, { backgroundColor: borderColor }]} />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Eliminar ${title}`}
                accessibilityState={{ disabled: deletingActivityId !== null }}
                disabled={deletingActivityId !== null}
                onPress={() => onDelete(activity)}
                style={styles.deleteButton}
              >
                {isDeleting
                  ? <ActivityIndicator size="small" color="#E11D48" />
                  : <IconSymbol name="trash" size={19} color="#E11D48" />}
              </Pressable>
            </View>
          );
        }) : (
          <View style={[styles.emptyCard, { backgroundColor: cardColor, borderColor }]}>
            <Text style={[styles.emptyText, { color: isDark ? '#94A3B8' : '#64748B' }]}>
              No hay actividades que coincidan con los filtros.
            </Text>
          </View>
        )}
      </ScrollView>

      {selectedActivity && (
        <ActivityDetailModal
          activity={selectedActivity}
          onClose={() => setSelectedActivity(null)}
          onSaved={(updatedActivity) => {
            onActivityUpdated(updatedActivity);
            setSelectedActivity(null);
          }}
        />
      )}

      {notification && headerHeight > 0 && (
        <StatusToast
          title={notification.title}
          message={notification.message}
          variant={notification.variant}
          top={headerHeight + 8}
          onDismiss={onDismissNotification}
        />
      )}
      <LoadingOverlay visible={isLoading} accessibilityLabel="Cargando actividades" />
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
  countLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  activityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 5,
    marginVertical: 4,
    shadowColor: '#173A72',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  activityAction: {
    flex: 1,
    minWidth: 0,
    marginVertical: 0,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    maxWidth: 100,
    marginLeft: 8,
    borderRadius: 18,
    paddingHorizontal: 4,
    paddingVertical: 7,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '700',
  },
  divider: {
    width: 1,
    height: 38,
    marginLeft: 8,
    marginRight: 0,
  },
  deleteButton: {
    width: 40,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 22,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: 'center',
  },
});
