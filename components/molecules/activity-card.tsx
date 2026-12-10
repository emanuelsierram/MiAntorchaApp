import { Checkbox } from '@/components/atoms/checkbox';
import { ThemedText } from '@/components/atoms/themed-text';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { StyleSheet, TouchableOpacity } from 'react-native';

interface ActivityCardProps {
  title: string;
  isCompleted: boolean;
  onToggle: () => void;
}

export function ActivityCard({ title, isCompleted, onToggle }: ActivityCardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const cardBg = isDark ? '#1E293B' : '#FFFFFF';
  const cardBorder = isDark ? '#334155' : '#F3F4F6';
  const titleColor = isDark ? '#ECEDEE' : '#374151';

  return (
    <TouchableOpacity 
      activeOpacity={0.8} 
      onPress={onToggle} 
      style={[styles.cardContainer, { backgroundColor: cardBg, borderColor: cardBorder }]}
    >
      <Checkbox 
        checked={isCompleted} 
        onPress={onToggle} 
        style={styles.checkbox} 
      />
      
      <ThemedText style={[styles.title, { color: titleColor }]} type="default">
        {title}
      </ThemedText>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  checkbox: {
    marginRight: 12,
  },
  title: {
    flex: 1,
  }
});