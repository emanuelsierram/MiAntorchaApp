import { CircularIcon } from '@/components/atoms/circular-icon';
import { PrimaryButton } from '@/components/atoms/primary-button';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface BannerProps {
  onAddActivity: () => void;
}

export function Banner({ onAddActivity }: BannerProps) {
  const [isPreviewVisible, setIsPreviewVisible] = useState(false);

  const closePreview = () => setIsPreviewVisible(false);

  const handleAddActivity = () => {
    closePreview();
    onAddActivity();
  };

  return (
    <>
      <Pressable
        accessibilityLabel="Ver vista previa del próximo evento"
        accessibilityRole="button"
        onPress={() => setIsPreviewVisible(true)}
        style={styles.banner}
      >
        <Image
          accessibilityLabel="Próximo evento: Encuentro Bíblico"
          contentFit="cover"
          source={{
                uri: 'https://github.com/emanuelsierram/portex-resources/blob/main/assets/images/banner-activity/banner.webp?raw=true',
              }}
          style={styles.image}
        />
      </Pressable>

      <Modal
        animationType="fade"
        onRequestClose={closePreview}
        presentationStyle="fullScreen"
        visible={isPreviewVisible}
      >
        <SafeAreaView style={styles.previewContainer}>
          <View style={styles.previewHeader}>
            <Text style={styles.previewTitle}>Vista previa del evento</Text>
            <Pressable
              accessibilityLabel="Cerrar vista previa"
              accessibilityRole="button"
              onPress={closePreview}
              style={styles.closeButton}
            >
              <CircularIcon
                name="xmark"
                size={20}
                iconColor="#FFFFFF"
                backgroundColor="rgba(255, 255, 255, 0.14)"
                style={styles.closeIcon}
              />
            </Pressable>
          </View>
          <View style={styles.previewImageContainer}>
            <Image
              accessibilityLabel="Próximo evento: Encuentro Bíblico"
              contentFit="contain"
              source={{
                uri: 'https://github.com/emanuelsierram/portex-resources/blob/main/assets/images/banner-activity/activity.webp?raw=true',
              }}
              style={styles.previewImage}
            />
          </View>
          <PrimaryButton
            title="Agregar Actividad"
            onPress={handleAddActivity}
            style={styles.addActivityButton}
          />
        </SafeAreaView>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  banner: {
    width: '100%',
    aspectRatio: 896 / 222,
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: 8,
  },
  image: {
    width: '100%',
    height: '100%',
    transform: [{ scaleY: 1.12, }, {scaleX: 1.05}],
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#07152B',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  previewHeader: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  previewTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },
  closeButton: {
    padding: 4,
  },
  closeIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  previewImageContainer: {
    flex: 1,
    justifyContent: 'center',
    marginVertical: 12,
  },
  previewImage: {
    width: '100%',
    height: '100%',
  },
  addActivityButton: {
    marginBottom: 8,
  },
});
