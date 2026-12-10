import { SectionHeader } from '@/components/molecules/section-header';
import { StudyInfoRow } from '@/components/molecules/study-info-row';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { StudyStudentDetails } from '@/src/types/study';
import { StyleSheet, View } from 'react-native';

interface StudyDetailsCardProps {
  details: StudyStudentDetails;
  isEditing: boolean;
  onToggleEditing: () => void;
  onChangeField: (field: keyof StudyStudentDetails, value: string) => void;
}

export function StudyDetailsCard({
  details,
  isEditing,
  onToggleEditing,
  onChangeField,
}: StudyDetailsCardProps) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View style={[
      styles.card,
      {
        backgroundColor: isDark ? '#1E293B' : '#FFFFFF',
        borderColor: isDark ? '#334155' : '#F1F5F9',
      },
    ]}>
      <SectionHeader
        title="Información del estudiante"
        iconName="book.fill"
        rightIconName={isEditing ? 'checkmark' : 'pencil'}
        rightIconColor={isEditing ? '#16A34A' : undefined}
        rightIconBackgroundColor={isEditing ? '#DCFCE7' : undefined}
        onRightIconPress={onToggleEditing}
      />

      <StudyInfoRow
        iconName="person"
        label="Nombre completo"
        value={details.name}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('name', value)}
      />
      <StudyInfoRow
        iconName="phone"
        label="Teléfono"
        value={details.phone}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('phone', value)}
      />
      <StudyInfoRow
        iconName="mappin"
        label="Dirección"
        value={details.address}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('address', value)}
      />
      <StudyInfoRow
        iconName="calendar"
        label="Edad"
        value={details.age}
        editable={isEditing}
        isEditing={isEditing}
        onChangeText={(value) => onChangeField('age', value)}
      />
      <StudyInfoRow
        iconName="book"
        label="Lección actual"
        value={`${details.currentLesson} de ${details.totalLessons}`}
        isEditing={isEditing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 3,
    marginBottom: 16,
  },
});
