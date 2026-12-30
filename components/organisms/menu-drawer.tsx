import { Icon } from '@/components/atoms/Icon';
import { ActionCard } from '@/components/molecules/action-card';
import { useSettings } from '@/src/context/settings-context';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { MemberService } from '@/src/services/member.service';
import { SessionService } from '@/src/services/session.service';
import { getProfileLabel } from '@/src/types/member';
import type { Member } from '@/src/types/member';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Platform, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';

interface MenuDrawerProps {
  onClose: () => void;
}

export function MenuDrawer({ onClose }: MenuDrawerProps) {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { showSettings } = useSettings();
  const [member, setMember] = useState<Member | null>(null);
  const [memberError, setMemberError] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadMember() {
      try {
        const usuarioId = await SessionService.getUserId();
        if (!usuarioId) {
          throw new Error('No se encontró el identificador del usuario en la sesión.');
        }

        const currentMember = await MemberService.getByUserId(usuarioId);
        if (isActive) {
          setMember(currentMember);
        }
      } catch (error) {
        console.error('Error al cargar el perfil del miembro:', error);
        if (isActive) {
          setMemberError(true);
        }
      }
    }

    void loadMember();

    return () => {
      isActive = false;
    };
  }, []);

  const textColor = isDark ? '#F8FAFC' : '#1E293B';
  const closeButtonBg = isDark ? '#334155' : '#F1F5F9';
  const separatorColor = isDark ? '#334155' : '#E2E8F0';

  const handleConfigurationPress = () => {
    onClose();
    // Esperar un pequeño delay para que la animación de cierre del Drawer termine antes de abrir la pantalla
    setTimeout(() => {
      router.push('/configuration');
    }, 300);
  };

  const handleProfilePress = () => {
    if (!member) {
      Alert.alert('Perfil', 'La información del miembro todavía no está disponible.');
      return;
    }

    onClose();
    setTimeout(() => {
      router.push('/member-details');
    }, 300);
  };

  const handleMockPress = (title: string, message: string) => {
    Alert.alert(title, message);
  };

  return (
    <View style={styles.container}>
      {/* Cabecera del Drawer con botón de cerrar */}
      <View style={styles.header}>
        <TouchableOpacity 
          onPress={onClose} 
          style={[styles.closeButton, { backgroundColor: closeButtonBg }]}
          activeOpacity={0.7}
        >
          <Icon family="Ionicons" name="close" size={22} color={textColor} />
        </TouchableOpacity>
      </View>

      <ScrollView 
        style={styles.menuScroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* 1. Tarjeta del Perfil de Usuario */}
        <ActionCard
          title={member ? `${member.nombres} ${member.apellidos}` : memberError ? 'Perfil no disponible' : 'Cargando perfil...'}
          subtitle={member ? getProfileLabel(member.perfil) : memberError ? 'No se pudo cargar la información del miembro.' : undefined}
          leftIconName="person.circle.fill"
          onPress={handleProfilePress}
          showArrow={false}
          noIconBackground={true}
          iconColor='#0b449b'
          flat={true}
          drawerText={true}
        />

        <View style={[styles.separator, { backgroundColor: separatorColor }]} />

        {/* 2. Bloque Medio (con Subtítulos) */}
        <View style={styles.section}>
          <ActionCard
            title="Encuentra tu Estudio Bíblico"
            subtitle="La mies es mucha y los obreros pocos."
            leftIconName="globe"
            onPress={() => handleMockPress('Buscador', 'Cargando buscador de estudios bíblicos...')}
            showArrow={true}
            noIconBackground={true}
            flat={true}
            drawerText={true}
          />
          <ActionCard
            title="Visita de un anciano"
            subtitle="Solicita la visita de tu anciano asociado."
            leftIconName="house.fill"
            onPress={() => handleMockPress('Solicitud', 'Abriendo formulario para solicitar visita de anciano...')}
            showArrow={true}
            noIconBackground={true}
            flat={true}
            drawerText={true}
          />
          <ActionCard
            title="Metas avanzadas"
            subtitle="Revisa las metas ya creadas."
            leftIconName="chart.bar.fill"
            onPress={() => handleMockPress('Metas', 'Cargando panel de metas avanzadas del miembro...')}
            showArrow={true}
            noIconBackground={true}
            flat={true}
            drawerText={true}
          />
          <ActionCard
            title="Mi Experiencia"
            subtitle="Prueba nuestro apartado comercial. Descarga la App y descúbrelo."
            leftIconName="smartphone"
            onPress={() => handleMockPress('Experiencia', 'Iniciando descarga o redirección a Mi Experiencia...')}
            showArrow={true}
            noIconBackground={true}
            flat={true}
            drawerText={true}
          />
        </View>

        <View style={[styles.separator, { backgroundColor: separatorColor }]} />

        {/* 3. Bloque Inferior (sin Subtítulos) */}
        <View style={styles.section}>
          <ActionCard
            title="Información"
            leftIconName="info.circle.fill"
            onPress={() => handleMockPress('Información', 'Mi Antorcha App v1.0.0\nConstruida para fomentar el crecimiento y estudios bíblicos.')}
            showArrow={true}
            noIconBackground={true}
            flat={true}
            drawerText={true}
          />
          <ActionCard
            title="Seguridad"
            leftIconName="shield.fill"
            onPress={() => handleMockPress('Seguridad', 'Abriendo ajustes de seguridad y privacidad...')}
            showArrow={true}
            noIconBackground={true}
            flat={true}
            drawerText={true}
          />
          <ActionCard
            title="Configuración"
            leftIconName="gearshape.fill"
            onPress={handleConfigurationPress}
            showArrow={true}
            noIconBackground={true}
            flat={true}
            drawerText={true}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: Platform.OS === 'ios' ? 48 : 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 16,
    marginBottom: 4,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  menuScroll: {
    marginTop: -12,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
  },
  separator: {
    height: 1,
    marginVertical: 10,
    opacity: 0.6,
  },
  section: {
    gap: 0,
  },
});
