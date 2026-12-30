import { IconSymbol } from '@/components/atoms/icon-symbol';
import { Image } from 'expo-image';
import { ACTIVITY_TYPE_ICONS } from '@/src/constants/activities';
import type { ActivityType } from '@/src/constants/activities';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

interface ActivityTypeSearchProps {
  activityTypes: ActivityType[];
  selectedType: ActivityType | null;
  onSelect: (activityType: ActivityType) => void;
  isLoading: boolean;
  errorMessage: string | null;
  onRetry: () => void;
}

export function ActivityTypeSearch({
  activityTypes,
  selectedType,
  onSelect,
  isLoading,
  errorMessage,
  onRetry,
}: ActivityTypeSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const tintColor = useThemeColor({}, 'tint');
  const isDark = useColorScheme() === 'dark';
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#DCE5F5';

  const filteredActivityTypes = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return activityTypes.filter(
      (activityType) =>
        activityType.activo &&
        activityType.nombre.toLocaleLowerCase().includes(query),
    );
  }, [activityTypes, search]);

  const closeModal = () => {
    setIsOpen(false);
    setSearch('');
  };

  const isDisabled = isLoading || errorMessage !== null;

  return (
    <>
      <View style={styles.fieldContainer}>
        <View style={styles.fieldLabelContainer}>
          <IconSymbol name="list.bullet" size={17} color={isDark ? '#94A3B8' : '#334155'} />
          <Text style={[styles.fieldLabel, { color: textColor }]}>Tipo de actividad</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Buscar tipo de actividad"
          onPress={() => setIsOpen(true)}
          disabled={isDisabled}
          style={[styles.selector, { backgroundColor: cardColor, borderColor: tintColor }]}
        >
          <Text
            numberOfLines={1}
            style={[styles.selectorText, { color: selectedType ? textColor : mutedColor }]}
          >
            {isLoading
              ? 'Cargando tipos de actividad...'
              : errorMessage
                ? 'Tipos de actividad no disponibles'
                : selectedType?.nombre ?? 'Selecciona un tipo'}
          </Text>
          {isLoading ? (
            <ActivityIndicator size="small" color={tintColor} />
          ) : (
            <IconSymbol name="chevron.down" size={21} color={tintColor} />
          )}
        </Pressable>
        {errorMessage ? (
          <View style={styles.errorContainer}>
            <Text style={[styles.errorText, { color: isDark ? '#FCA5A5' : '#B91C1C' }]}>
              {errorMessage}
            </Text>
            <Pressable
              accessibilityRole="button"
              onPress={onRetry}
              style={styles.retryButton}
            >
              <Text style={[styles.retryText, { color: tintColor }]}>Reintentar</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <Modal
        transparent
        visible={isOpen}
        animationType="fade"
        onRequestClose={closeModal}
      >
        <View style={styles.modalOverlay}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Cerrar selección de actividad"
            onPress={closeModal}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.modalContent, { backgroundColor: cardColor }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: textColor }]}>Tipo de actividad</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cerrar selector de actividad"
                onPress={closeModal}
                style={styles.closeButton}
              >
                <IconSymbol name="xmark" size={20} color={mutedColor} />
              </Pressable>
            </View>
            <View style={[styles.searchInputContainer, { borderColor }]}>
              <IconSymbol name="magnifyingglass" size={19} color={mutedColor} />
              <TextInput
                accessibilityLabel="Buscar actividades"
                autoCapitalize="none"
                onChangeText={setSearch}
                placeholder="Buscar actividad"
                placeholderTextColor={mutedColor}
                style={[styles.searchInput, { color: textColor }]}
                value={search}
              />
            </View>
            <FlatList
              data={filteredActivityTypes}
              keyExtractor={(item) => String(item.id)}
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: mutedColor }]}>
                  No se encontraron tipos de actividad.
                </Text>
              }
              renderItem={({ item }) => (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => {
                    onSelect(item);
                    closeModal();
                  }}
                  style={[styles.activityOption, { borderBottomColor: borderColor }]}
                >
                  <View style={[styles.activityIcon, { backgroundColor: isDark ? '#1E3A8A' : '#E8F0FF' }]}>
                    {item.icono ? (
                      <Image
                        contentFit="contain"
                        source={{ uri: item.icono }}
                        style={styles.activityImage}
                      />
                    ) : (
                      <IconSymbol
                        name={ACTIVITY_TYPE_ICONS[item.codigo] ?? 'list.bullet'}
                        size={22}
                        color={tintColor}
                      />
                    )}
                  </View>
                  <Text style={[styles.activityName, { color: textColor }]}>{item.nombre}</Text>
                </Pressable>
              )}
              style={styles.activityList}
            />
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  fieldContainer: {
    marginBottom: 20,
  },
  fieldLabelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 15,
    fontWeight: '700',
  },
  selector: {
    minHeight: 52,
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  errorContainer: {
    marginTop: 8,
    gap: 6,
  },
  errorText: {
    fontSize: 13,
  },
  retryButton: {
    alignSelf: 'flex-start',
    paddingVertical: 4,
  },
  retryText: {
    fontSize: 14,
    fontWeight: '700',
  },
  selectorText: {
    flex: 1,
    fontSize: 15,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(15, 23, 42, 0.4)',
  },
  modalContent: {
    maxHeight: '80%',
    borderRadius: 20,
    padding: 20,
    elevation: 8,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 20,
  },
  modalTitle: {
    flex: 1,
    fontSize: 18,
    fontWeight: '700',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchInputContainer: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  searchInput: {
    flex: 1,
    minHeight: 44,
    fontSize: 15,
  },
  activityList: {
    flexGrow: 0,
  },
  activityOption: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingVertical: 8,
  },
  activityIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activityImage: {
    width: 24,
    height: 24,
  },
  activityName: {
    flex: 1,
    fontSize: 15,
  },
  emptyText: {
    textAlign: 'center',
    paddingVertical: 28,
    fontSize: 14,
  },
});
