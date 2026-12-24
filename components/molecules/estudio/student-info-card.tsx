import { CircularIcon } from '@/components/atoms/circular-icon';
import { useAlert } from '@/src/context/alert-context';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

interface StudentInfoCardProps {
  id: string;
  name: string;
  weeks: string;
  frequency?: string | null;
  onPress?: () => void;
  onDelete?: (id: string) => void | Promise<void>;
  isDeleting?: boolean;
  isPending?: boolean;
}

export function StudentInfoCard({
  id,
  name,
  weeks,
  frequency,
  onPress,
  onDelete,
  isDeleting = false,
  isPending = false,
}: StudentInfoCardProps) {
  const tintColor = useThemeColor({}, 'tint');
  const isDark = useColorScheme() === 'dark';
  const { showAlert } = useAlert();
  const primaryText = '#FFFFFF';
  const secondaryText = isDark ? '#BFDBFE' : '#DCE9FF';
  const progressLabel = frequency?.toLowerCase() === 'diario'
    ? 'Día'
    : frequency?.toLowerCase() === 'mensual'
      ? 'Mes'
      : 'Semana';
  const displayedProgress = weeks.replace(/^Semana(?=\s)/, progressLabel);

  const handleDeletePress = () => {
    if (!onDelete || isDeleting) return;

    showAlert({
      title: '¿Eliminar estudio bíblico?',
      text: `¿Quieres eliminar el estudio de ${name}? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      onConfirm: () => onDelete(id),
    });
  };

  return (
    <View style={styles.card}>
      <LinearGradient
        colors={[tintColor, isDark ? '#1E3A8A' : '#2563C7', tintColor]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Estudio de ${name}`}
        disabled={!onPress}
        onPress={onPress}
        style={({ pressed }) => [
          styles.cardContent,
          { opacity: pressed ? 0.8 : 1 },
        ]}
      >
        <View style={styles.header}>
          <CircularIcon
            name="person"
            size={32}
            iconColor={tintColor}
            backgroundColor="#FFFFFF"
            style={styles.personIcon}
          />
        </View>
        <Text numberOfLines={1} style={[styles.name, { color: primaryText }]}>{name}</Text>
        <Text style={[styles.weeks, { color: secondaryText }]}>
          {isPending ? 'Sincronizando...' : displayedProgress}
        </Text>
      </Pressable>
      {onDelete ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Eliminar estudio de ${name}`}
          disabled={isDeleting}
          onPress={handleDeletePress}
          style={({ pressed }) => [
            styles.deleteButton,
            { opacity: pressed || isDeleting ? 0.7 : 1 },
          ]}
        >
          {isDeleting ? (
            <ActivityIndicator size="small" color="#FFFFFF" />
          ) : (
            <CircularIcon
              name="trash"
              size={22}
              iconColor="#FFFFFF"
              backgroundColor="transparent"
              style={styles.deleteIcon}
            />
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 190,
    height: 128,
    borderRadius: 22,
    overflow: 'hidden',
  },
  cardContent: {
    flex: 1,
    padding: 14,
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deleteButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 28,
    height: 28,
    zIndex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteIcon: {
    width: 28,
    height: 28,
  },
  personIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 8,
  },
  weeks: {
    fontSize: 14,
    marginTop: 2,
  },
});
