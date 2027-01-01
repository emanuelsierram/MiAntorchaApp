import { LoadingOverlay } from '@/components/molecules/loading-overlay';
import { SectionHeader } from '@/components/molecules/section-header';
import type { StatusToastVariant } from '@/components/molecules/status-toast';
import { StatusToast } from '@/components/molecules/status-toast';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { MemberService } from '@/src/services/member.service';
import type { CreateMemberRequest } from '@/src/types/member';
import { FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import type { TextInputProps } from 'react-native';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

interface Notification {
  title: string;
  message: string;
  variant: StatusToastVariant;
}

const initialForm: Omit<CreateMemberRequest, 'perfil'> = {
  nombres: '',
  apellidos: '',
  email: '',
  telefono: '',
  contrasena: '',
};

function getErrorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Ocurrió un error inesperado.';
}

export default function RegisterScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [form, setForm] = useState<CreateMemberRequest>(initialForm);
  const [isChurchMember, setIsChurchMember] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<Notification | null>(null);

  const backgroundColor = isDark ? '#0F172A' : '#F8FAFC';
  const cardColor = isDark ? '#1E293B' : '#FFFFFF';
  const textColor = isDark ? '#F8FAFC' : '#1E293B';
  const secondaryTextColor = isDark ? '#94A3B8' : '#64748B';
  const borderColor = isDark ? '#334155' : '#E2E8F0';
  const inputColor = isDark ? '#0F172A' : '#F8FAFC';

  const updateField = <Key extends keyof typeof initialForm>(
    key: Key,
    value: (typeof initialForm)[Key],
  ) => {
    setForm((currentForm) => ({ ...currentForm, [key]: value }));
  };

  const dismissNotification = useCallback(() => {
    if (notification?.variant === 'success') {
      router.replace('/login');
    }
    setNotification(null);
  }, [notification, router]);

  const handleRegister = async () => {
    const member: CreateMemberRequest = {
      nombres: form.nombres.trim(),
      apellidos: form.apellidos.trim(),
      email: form.email.trim(),
      telefono: form.telefono.trim(),
      contrasena: form.contrasena,
      perfil: isChurchMember ? 'MIEMBRO' : 'VISITA',
    };

    if (
      !member.nombres ||
      !member.apellidos ||
      !member.email ||
      !member.telefono ||
      !member.contrasena.trim() ||
      isChurchMember === null
    ) {
      setNotification({
        title: 'Datos incompletos',
        message: 'Completa todos los campos y responde si eres miembro de alguna iglesia.',
        variant: 'error',
      });
      return;
    }

    if (!/^\d{4}$/.test(member.contrasena)) {
      setNotification({
        title: 'PIN no válido',
        message: 'La contraseña debe ser un PIN de exactamente 4 dígitos numéricos.',
        variant: 'error',
      });
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(member.email)) {
      setNotification({
        title: 'Email no válido',
        message: 'Ingresa una dirección de email válida.',
        variant: 'error',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await MemberService.register(member);
      setNotification({
        title: 'Registro exitoso',
        message: 'Tu cuenta se creó correctamente. Te llevaremos al inicio de sesión.',
        variant: 'success',
      });
    } catch (error) {
      console.error('[RegisterScreen] Error al registrar el miembro:', error);
      setNotification({
        title: 'No se pudo registrar',
        message: getErrorMessage(error),
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (
    label: string,
    placeholder: string,
    icon: 'user' | 'users' | 'envelope' | 'phone' | 'lock',
    value: string,
    onChangeText: (text: string) => void,
    keyboardType: TextInputProps['keyboardType'] = 'default',
    autoCapitalize: TextInputProps['autoCapitalize'] = 'sentences',
    secureTextEntry = false,
    maxLength?: number,
  ) => (
    <View style={styles.field}>
      <Text style={[styles.fieldLabel, { color: secondaryTextColor }]}>{label}</Text>
      <View style={[styles.inputContainer, { backgroundColor: inputColor, borderColor }]}>
        <FontAwesome
          name={icon}
          size={17}
          color={isDark ? '#93C5FD' : '#1450B8'}
          style={styles.inputIcon}
        />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          editable={!isSubmitting && notification?.variant !== 'success'}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          secureTextEntry={secureTextEntry}
          maxLength={maxLength}
          placeholder={placeholder}
          placeholderTextColor={secondaryTextColor}
          accessibilityLabel={label}
          style={[styles.input, { color: textColor }]}
        />
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.screen, { backgroundColor }]}
    >
      <View style={styles.headerContainer}>
        <TopNavBar
          title="Crear cuenta"
          showLeftIcon
          showMenuIcon={false}
          onLeftIconPress={() => router.replace('/login')}
        />
      </View>
      <ScrollView
        style={[styles.bodyScroll, { backgroundColor }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View style={[styles.formCard, { backgroundColor: cardColor, borderColor }]}>
          <SectionHeader title="Información del usuario" iconName="person.circle.fill" />
          {renderField(
            'Nombres',
            'Digite el nombre...',
            'user',
            form.nombres,
            (value) => updateField('nombres', value),
            'default',
            'words',
          )}
          {renderField(
            'Apellidos',
            'Digite los apellidos...',
            'users',
            form.apellidos,
            (value) => updateField('apellidos', value),
            'default',
            'words',
          )}
          {renderField(
            'Email',
            'Digite su correo electrónico...',
            'envelope',
            form.email,
            (value) => updateField('email', value),
            'email-address',
            'none',
          )}
          {renderField(
            'Teléfono',
            'Digite su número de teléfono...',
            'phone',
            form.telefono,
            (value) => updateField('telefono', value),
            'phone-pad',
            'none',
          )}
          {renderField(
            'PIN de 4 dígitos',
            'Digite su PIN de 4 dígitos...',
            'lock',
            form.contrasena,
            (value) => updateField('contrasena', value.replace(/\D/g, '').slice(0, 4)),
            'number-pad',
            'none',
            true,
            4,
          )}

          <View style={styles.field}>
            <Text style={[styles.fieldLabel, { color: secondaryTextColor }]}>
              ¿Soy miembro de alguna iglesia?
            </Text>
            <View style={styles.answerRow}>
              {[
                { label: 'Sí', value: true },
                { label: 'No', value: false },
              ].map((answer) => {
                const isSelected = isChurchMember === answer.value;
                return (
                  <TouchableOpacity
                    key={answer.label}
                    style={[
                      styles.answerButton,
                      { borderColor },
                      isSelected && styles.answerButtonSelected,
                    ]}
                    onPress={() => setIsChurchMember(answer.value)}
                    disabled={isSubmitting || notification?.variant === 'success'}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: isSelected }}
                  >
                    <Text
                      style={[
                        styles.answerText,
                        { color: isSelected ? '#FFFFFF' : textColor },
                      ]}
                    >
                      {answer.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, (isSubmitting || notification?.variant === 'success') && styles.disabledButton]}
            onPress={handleRegister}
            disabled={isSubmitting || notification?.variant === 'success'}
            accessibilityRole="button"
          >
            <Text style={styles.primaryButtonText}>Registrarse</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <StatusBar barStyle="light-content" />
      {notification && (
        <StatusToast
          title={notification.title}
          message={notification.message}
          variant={notification.variant}
          top={60}
          duration={notification.variant === 'success' ? 2000 : 5000}
          onDismiss={dismissNotification}
        />
      )}
      <LoadingOverlay visible={isSubmitting} accessibilityLabel="Registrando miembro" />
    </KeyboardAvoidingView>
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
  inputContainer: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    minHeight: 48,
    paddingVertical: 12,
    fontSize: 16,
  },
  answerRow: {
    flexDirection: 'row',
    gap: 8,
  },
  answerButton: {
    width: 68,
    minHeight: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 10,
    backgroundColor: 'transparent',
  },
  answerButtonSelected: {
    backgroundColor: '#1450B8',
    borderColor: '#1450B8',
  },
  answerText: {
    fontSize: 15,
    fontWeight: '700',
  },
  primaryButton: {
    minHeight: 50,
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
  disabledButton: {
    opacity: 0.6,
  },
});
