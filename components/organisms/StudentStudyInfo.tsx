import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Icon } from '@/components/atoms/Icon';
import { FormHeader } from '@/components/molecules/form-header';
import type { Student } from '@/src/data/mock-students';

type StudentField = 'nombre' | 'apellido' | 'edad' | 'telefono' | 'direccion' | 'fechaInicio';
type FieldItem = { key: StudentField; label: string };

const fields: FieldItem[] = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'apellido', label: 'Apellido' },
  { key: 'edad', label: 'Edad' },
  { key: 'telefono', label: 'Teléfono' },
  { key: 'direccion', label: 'Dirección' },
  { key: 'fechaInicio', label: 'Fecha de inicio' },
];

type Props = {
  student: Student;
};

export function StudentStudyInfo({ student }: Props) {
  const [values, setValues] = useState(student);
  const [isEditing, setIsEditing] = useState(false);

  const updateField = (key: StudentField, value: string) => {
    setValues((current) => ({ ...current, [key]: value }));
  };

  return (
    <View style={styles.card}>
      <FormHeader
        title="Información del alumno"
        action={
          <Pressable
            accessibilityLabel={isEditing ? 'Guardar cambios' : 'Editar información'}
            accessibilityRole="button"
            onPress={() => setIsEditing((editing) => !editing)}
            style={styles.editButton}>
            <Icon
              family="Ionicons"
              name={isEditing ? 'checkmark' : 'create-outline'}
              size={22}
              color="#31589b"
            />
          </Pressable>
        }
      />
      <View style={styles.fields}>
        {fields.map(({ key, label }) => (
          <View key={key} style={styles.field}>
            <Text style={styles.label}>{label}</Text>
            {isEditing ? (
              <TextInput
                accessibilityLabel={label}
                onChangeText={(value) => updateField(key, value)}
                style={styles.input}
                value={values[key]}
              />
            ) : (
              <Text style={styles.value}>{values[key]}</Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderColor: '#e3e8f0',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 20,
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  fields: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingTop: 8,
  },
  field: {
    marginBottom: 14,
    paddingRight: 8,
    width: '50%',
  },
  label: {
    color: '#687488',
    fontSize: 12,
    marginBottom: 4,
  },
  value: {
    color: '#202a3a',
    fontSize: 14,
    fontWeight: '500',
  },
  input: {
    borderBottomColor: '#b8c5d8',
    borderBottomWidth: 1,
    color: '#202a3a',
    fontSize: 14,
    minHeight: 28,
    paddingVertical: 2,
  },
  editButton: {
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 44,
    minWidth: 44,
  },
});
