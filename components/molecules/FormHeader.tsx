import { StyleSheet, Text, View } from 'react-native';

type Props = {
  action?: React.ReactNode;
  title: string;
};

export function FormHeader({ action, title }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{title}</Text>
      {action ?? null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 48,
  },
  title: {
    color: '#202a3a',
    fontSize: 18,
    fontWeight: '700',
  },
});
