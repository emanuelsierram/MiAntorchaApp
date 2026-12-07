import { StyleSheet, Text, View } from 'react-native';

import { ActionIconButton } from '@/components/atoms/ActionIconButton';

type Props = {
  onBack: () => void;
  title: string;
};

export function SectionHeader({ onBack, title }: Props) {
  return (
    <View style={styles.container}>
      <ActionIconButton accessibilityLabel="Regresar" icon="arrow-back" onPress={onBack} />
      <Text style={styles.title}>{title}</Text>
      <View style={styles.spacer} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    minHeight: 56,
  },
  title: {
    color: '#202a3a',
    flex: 1,
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 8,
  },
  spacer: {
    width: 44,
  },
});
