import { IconSymbol } from '@/components/atoms/icon-symbol';
import { ActivitySelection, ActivityType } from '@/src/constants/activities';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const ACTIVITY_TYPE_ICONS: Record<string, React.ComponentProps<typeof IconSymbol>['name']> = {
  PREDICACION_CALLE: 'book.fill',
  PREDICACION_GRUPO_PEQUENO: 'person.2.fill',
  VISITA_AMIGO_ESPERANZA: 'house.fill',
  REPARTIR_LITERATURAS: 'briefcase.fill',
  HABLAR_DE_CRISTO: 'text.bubble.fill',
};

interface ActivityTypeSearchProps {
  activityTypes: ActivityType[];
  selectedType: ActivitySelection | null;
  onSelect: (selection: ActivitySelection) => void;
}

export function ActivityTypeSearch({
  activityTypes,
  selectedType,
  onSelect,
}: ActivityTypeSearchProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const tintColor = useThemeColor({}, 'tint');
  const isDark = useColorScheme() === 'dark';
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#0F172A';
  const mutedColor = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#DCE5F5';

  const filteredOptions = useMemo((): ActivitySelection[] => {
    const query = search.trim().toLocaleLowerCase();
    const activityOptions = activityTypes.filter(
      (activityType) =>
        activityType.activo &&
        activityType.nombre.toLocaleLowerCase().includes(query),
    ).map((activityType) => ({ kind: 'activity' as const, activityType }));

    return 'otra actividad'.includes(query)
      ? [...activityOptions, { kind: 'other' }]
      : activityOptions;
  }, [activityTypes, search]);

  const closeModal = () => {
    setIsOpen(false);
    setSearch('');
  };

  const selectedLabel = selectedType
    ? selectedType.kind === 'other'
      ? 'Otra actividad'
      : selectedType.activityType.nombre
    : null;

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
          style={[styles.selector, { backgroundColor: cardColor, borderColor: tintColor }]}
        >
          <Text
            numberOfLines={1}
            style={[styles.selectorText, { color: selectedLabel ? textColor : mutedColor }]}
          >
            {selectedLabel ?? 'Selecciona un tipo'}
          </Text>
          <IconSymbol name="chevron.down" size={21} color={tintColor} />
        </Pressable>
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
            <Text style={[styles.modalTitle, { color: textColor }]}>Tipo de actividad</Text>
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
              data={filteredOptions}
              keyExtractor={(item) =>
                item.kind === 'other' ? 'other' : String(item.activityType.id)
              }
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={[styles.emptyText, { color: mutedColor }]}>
                  No se encontraron actividades.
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
                    <IconSymbol
                      name={
                        item.kind === 'other'
                          ? 'plus'
                          : ACTIVITY_TYPE_ICONS[item.activityType.codigo] ?? 'list.bullet'
                      }
                      size={22}
                      color={tintColor}
                    />
                  </View>
                  <Text style={[styles.activityName, { color: textColor }]}>
                    {item.kind === 'other' ? 'Otra actividad' : item.activityType.nombre}
                  </Text>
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
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 16,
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
