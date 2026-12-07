import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SectionHeader } from '@/components/molecules/section-header';

type Props = {
  children: ReactNode;
  onBack: () => void;
};

export function StudentStudyTemplate({ children, onBack }: Props) {
  return (
    <SafeAreaView edges={['top']} style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <SectionHeader
          iconAccessibilityLabel="Regresar"
          iconName="chevron.left"
          onIconPress={onBack}
          title="Estudio Bíblico"
        />
        <View>{children}</View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#f6f8fc',
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingBottom: 28,
  },
});
