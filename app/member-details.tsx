import { ActionCard } from '@/components/molecules/action-card';
import { SectionHeader } from '@/components/molecules/section-header';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { useAlert } from '@/src/context/alert-context';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { MemberService } from '@/src/services/member.service';
import { SessionService } from '@/src/services/session.service';
import type { Member, MemberProfile, UpdateMemberRequest } from '@/src/types/member';
import { getProfileLabel, memberProfiles } from '@/src/types/member';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import type { TextInputProps } from 'react-native';
import {
  ActivityIndicator,
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

function toEditableProfile(profile: string): MemberProfile {
  return memberProfiles.find((option) => option === profile) ?? 'MIEMBRO';
}

export default function MemberDetailsScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { showAlert } = useAlert();
  const [member, setMember] = useState<Member | null>(null);
  const [form, setForm] = useState<UpdateMemberRequest | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [isProfilePickerOpen, setIsProfilePickerOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const backgroundColor = isDark ? '#0F172A' : '#F8FAFC';
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#1E293B';
  const secondaryTextColor = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#E2E8F0';
  const inputColor = isDark ? '#0F172A' : '#F8FAFC';

  useEffect(() => {
    let isActive = true;

    async function loadMember() {
      try {
        const usuarioId = await SessionService.getUserId();
        if (!usuarioId) {
          throw new Error('No se encontró el identificador del usuario en la sesión.');
        }

        const loadedMember = await MemberService.getByUserId(usuarioId);
        if (isActive) {
          setMember(loadedMember);
          setForm({
            nombres: loadedMember.nombres,
            apellidos: loadedMember.apellidos,
            email: loadedMember.email,
            telefono: loadedMember.telefono,
            perfil: toEditableProfile(loadedMember.perfil),
          });
          setLoadError(null);
        }
      } catch (error) {
        console.error('Error al cargar los detalles del miembro:', error);
        if (isActive) {
          setLoadError(getErrorMessage(error));
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    void loadMember();

    return () => {
      isActive = false;
    };
  }, [loadAttempt]);

  const updateField = <Key extends keyof UpdateMemberRequest>(
    key: Key,
    value: UpdateMemberRequest[Key],
  ) => {
    setForm((currentForm) => currentForm ? { ...currentForm, [key]: value } : currentForm);
  };

  const handleCancelEdit = () => {
    if (!member) return;

    setForm({
      nombres: member.nombres,
      apellidos: member.apellidos,
      email: member.email,
      telefono: member.telefono,
      perfil: toEditableProfile(member.perfil),
    });
    setIsEditing(false);
    setIsProfilePickerOpen(false);
  };

  const handleSave = async () => {
    if (!member || !form) return;

    const updatedMember: UpdateMemberRequest = {
      nombres: form.nombres.trim(),
      apellidos: form.apellidos.trim(),
      email: form.email.trim(),
      telefono: form.telefono.trim(),
      perfil: form.perfil,
    };

    if (!updatedMember.nombres || !updatedMember.apellidos || !updatedMember.email || !updatedMember.telefono) {
      Alert.alert('Datos incompletos', 'Completa nombres, apellidos, email y teléfono.');
      return;
    }

    setIsSaving(true);
    try {
      await MemberService.updateById(member.id, updatedMember);
      setMember((currentMember) => currentMember ? { ...currentMember, ...updatedMember } : currentMember);
      setForm(updatedMember);
      setIsEditing(false);
      setIsProfilePickerOpen(false);
      Alert.alert('Perfil actualizado', 'Los datos del miembro se guardaron correctamente.');
    } catch (error) {
      console.error('Error al actualizar el miembro:', error);
      Alert.alert('No se pudo actualizar', getErrorMessage(error));
    } finally {
      setIsSaving(false);
    }
  };

  const performDelete = async () => {
    if (!member) return;

    setIsDeleting(true);
    try {
      await MemberService.deleteById(member.id);
      await SessionService.clearToken();
      router.replace('/login');
    } catch (error) {
      console.error('Error al eliminar el miembro:', error);
      setIsDeleting(false);
      Alert.alert('No se pudo eliminar', getErrorMessage(error));
    }
  };

  const handleDelete = () => {
    showAlert({
      title: 'Eliminar miembro',
      text: 'Esta acción eliminará tu perfil y cerrará tu sesión. No se puede deshacer.',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar',
      onConfirm: performDelete,
    });
  };

  const renderField = (
    label: string,
    value: string,
    onChangeText: (text: string) => void,
    keyboardType: TextInputProps['keyboardType'] = 'default',
    autoCapitalize: TextInputProps['autoCapitalize'] = 'sentences',
  ) => (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: secondaryTextColor }]}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        editable={isEditing && !isSaving && !isDeleting}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoCorrect={false}
        placeholder={label}
        placeholderTextColor={secondaryTextColor}
        style={[
          styles.input,
          {
            backgroundColor: isEditing ? inputColor : 'transparent',
            borderColor: isEditing ? borderColor : 'transparent',
            color: textColor,
          },
        ]}
      />
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor }]}>
      <StatusBar barStyle="light-content" />
      <View style={styles.headerContainer}>
        <TopNavBar
          title="Detalles del miembro"
          showLeftIcon
          showMenuIcon={false}
          onLeftIconPress={() => router.back()}
        />
      </View>

      <ScrollView
        style={[styles.bodyScroll, { backgroundColor }]}
        contentContainerStyle={[
          styles.content,
          (isLoading || loadError || !member || !form) && styles.centerContent,
        ]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {isLoading ? (
          <>
            <ActivityIndicator size="large" color="#1450B8" />
            <Text style={[styles.statusText, { color: secondaryTextColor }]}>Cargando perfil...</Text>
          </>
        ) : loadError || !member || !form ? (
          <>
            <Text style={[styles.errorTitle, { color: textColor }]}>No se pudo cargar el perfil</Text>
            <Text style={[styles.statusText, { color: secondaryTextColor }]}>
              {loadError ?? 'No se encontró la información del miembro.'}
            </Text>
            <TouchableOpacity
              style={[styles.primaryButton, styles.retryButton]}
              onPress={() => {
                setIsLoading(true);
                setLoadAttempt((attempt) => attempt + 1);
              }}
            >
              <Text style={styles.primaryButtonText}>Reintentar</Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
          <View style={[styles.formCard, { backgroundColor: cardColor, borderColor }]}>
            <SectionHeader
              title="Información del miembro"
              iconName="person.circle.fill"
              rightIconName={isEditing ? undefined : 'pencil'}
              onRightIconPress={!isSaving && !isDeleting ? () => setIsEditing(true) : undefined}
            />
            {renderField('Nombres', form.nombres, (value) => updateField('nombres', value), 'default', 'words')}
            {renderField('Apellidos', form.apellidos, (value) => updateField('apellidos', value), 'default', 'words')}
            {renderField('Email', form.email, (value) => updateField('email', value), 'email-address', 'none')}
            {renderField('Teléfono', form.telefono, (value) => updateField('telefono', value), 'phone-pad', 'none')}

            <View style={styles.field}>
              <Text style={[styles.fieldLabel, { color: secondaryTextColor }]}>Perfil</Text>
              {isEditing ? (
                <>
                  <TouchableOpacity
                    style={[styles.input, styles.profileSelector, { backgroundColor: inputColor, borderColor }]}
                    onPress={() => setIsProfilePickerOpen((open) => !open)}
                    disabled={isSaving || isDeleting}
                  >
                    <Text style={[styles.inputText, { color: textColor }]}>{getProfileLabel(form.perfil)}</Text>
                    <Text style={[styles.selectorIndicator, { color: secondaryTextColor }]}>{isProfilePickerOpen ? '▲' : '▼'}
                    </Text>
                  </TouchableOpacity>
                  {isProfilePickerOpen && (
                    <View style={[styles.profileOptions, { borderColor }]}>
                      {memberProfiles.map((profile) => (
                        <TouchableOpacity
                          key={profile}
                          style={[
                            styles.profileOption,
                            profile === form.perfil && { backgroundColor: isDark ? '#172554' : '#EFF6FF' },
                          ]}
                          onPress={() => {
                            updateField('perfil', profile);
                            setIsProfilePickerOpen(false);
                          }}
                        >
                          <Text style={[styles.inputText, { color: textColor }]}>{getProfileLabel(profile)}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </>
              ) : (
                <Text style={[styles.readOnlyValue, { color: textColor }]}>{getProfileLabel(member.perfil)}</Text>
              )}
            </View>

            <View style={[styles.comingSoonCard, { backgroundColor: inputColor, borderColor }]}>
              <Text style={[styles.fieldLabel, { color: secondaryTextColor }]}>Anciano asociado</Text>
              <Text style={[styles.comingSoonText, { color: secondaryTextColor }]}>Próximamente</Text>
            </View>
          </View>

                <View style={styles.groupSection}>
            <Text style={[styles.sectionHeader, { color: secondaryTextColor }]}>GRUPO PEQUEÑO ASOCIADO</Text>
            <ActionCard
              title="Grupo pequeño de muestra"
              subtitle="Asociación simulada - Próximamente"
              leftIconName="house.fill"
              onPress={() => Alert.alert('Grupo pequeño', 'La información real del grupo estará disponible próximamente.')}
              showArrow={false}
            />
          </View>

          {isEditing && (
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={[styles.secondaryButton, { borderColor }]}
                onPress={handleCancelEdit}
                disabled={isSaving || isDeleting}
              >
                <Text style={[styles.secondaryButtonText, { color: textColor }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.primaryButton, (isSaving || isDeleting) && styles.disabledButton]}
                onPress={handleSave}
                disabled={isSaving || isDeleting}
              >
                <Text style={styles.primaryButtonText}>{isSaving ? 'Guardando...' : 'Guardar cambios'}</Text>
              </TouchableOpacity>
            </View>
          )}

          
    

          <TouchableOpacity
            style={[styles.deleteButton, isDeleting && styles.disabledButton]}
            onPress={handleDelete}
            disabled={isSaving || isDeleting}
          >
            <Text style={styles.deleteButtonText}>{isDeleting ? 'Eliminando...' : 'Eliminar miembro'}</Text>
          </TouchableOpacity>

          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerContainer: {
    backgroundColor: '#0b449b',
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
    paddingBottom: 48,
    gap: 16,
  },
  formCard: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 20,
    gap: 18,
  },
  field: {
    gap: 7,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
  },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  inputText: {
    fontSize: 16,
    fontWeight: '500',
  },
  readOnlyValue: {
    minHeight: 48,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 16,
    fontWeight: '500',
  },
  profileSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  selectorIndicator: {
    fontSize: 22,
  },
  profileOptions: {
    borderWidth: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  profileOption: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  comingSoonCard: {
    minHeight: 66,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    justifyContent: 'center',
    gap: 5,
  },
  comingSoonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  groupSection: {
    marginTop: 4,
  },
  sectionHeader: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.8,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
  },
  primaryButton: {
    minHeight: 50,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1450B8',
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  secondaryButton: {
    minHeight: 50,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: 16,
  },
  secondaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  deleteButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
    borderWidth: 1,
    borderRadius: 14,
  },
  deleteButtonText: {
    color: '#DC2626',
    fontSize: 15,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
  centerContent: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
    gap: 14,
  },
  statusText: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  retryButton: {
    flex: 0,
    minWidth: 160,
  },
});
