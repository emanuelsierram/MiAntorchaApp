import { ActivityDateRangeFilter, type ActivityDateRange } from '@/components/molecules/actividades/activity-date-range-filter';
import { ActivityStatusFilter, type ActivityStatusFilterValue } from '@/components/molecules/actividades/activity-status-filter';
import { ActivityWeekdayFilter } from '@/components/molecules/actividades/activity-weekday-filter';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { StyleSheet, View } from 'react-native';

interface ActivityHistoryFiltersProps {
  status: ActivityStatusFilterValue;
  dateRange: ActivityDateRange;
  weekdays: number[];
  onStatusChange: (value: ActivityStatusFilterValue) => void;
  onDateRangeChange: (value: ActivityDateRange) => void;
  onWeekdaysChange: (value: number[]) => void;
}

export function ActivityHistoryFilters({
  status,
  dateRange,
  weekdays,
  onStatusChange,
  onDateRangeChange,
  onWeekdaysChange,
}: ActivityHistoryFiltersProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View style={[styles.container, { backgroundColor: isDark ? '#1E293B' : '#EEF3FF' }]}>
      <View style={styles.topRow}>
        <ActivityStatusFilter value={status} onChange={onStatusChange} />
        <ActivityDateRangeFilter value={dateRange} onChange={onDateRangeChange} />
      </View>
      <ActivityWeekdayFilter value={weekdays} onChange={onWeekdaysChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 24,
    padding: 14,
    marginBottom: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
});
