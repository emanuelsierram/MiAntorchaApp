import { Banner } from '@/components/molecules/banner';
import { AddActivityForm } from '@/components/organisms/add-activity-form';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { ThemedView } from '@/components/themed-view';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ComponentRef, useRef } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

export default function ActivitiesScreen() {
  const router = useRouter();
  const scrollRef = useRef<ComponentRef<typeof ScrollView> | null>(null);
  const tintColor = useThemeColor({}, 'tint');

  return (
    <ThemedView style={styles.container}>
      <StatusBar style="light" />
      <View style={[styles.header, { backgroundColor: tintColor }]}>
        <TopNavBar
          title="Actividades"
          showLeftIcon
          showMenuIcon={true}
          onLeftIconPress={() => router.back()}
        />
      </View>
      <ScrollView
        ref={scrollRef}
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Banner onAddActivity={() => scrollRef.current?.scrollToEnd({ animated: true })} />
        <AddActivityForm />
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    zIndex: 1,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 28,
  },
});
