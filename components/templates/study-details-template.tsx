import { StudyDetailsCard } from '@/components/organisms/study-details-card';
import { StudyLessonsTable } from '@/components/organisms/study-lessons-table';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { StatusToast, StatusToastVariant } from '@/components/molecules/status-toast';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { StudyLessonResponse, StudyStudentDetails } from '@/src/types/study';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';

interface StudyDetailsNotification {
  title: string;
  message: string;
  variant: StatusToastVariant;
  onDismiss: () => void;
}

interface StudyDetailsTemplateProps {
  details: StudyStudentDetails;
  lessons: StudyLessonResponse[];
  isEditing: boolean;
  notification?: StudyDetailsNotification | null;
  onBack: () => void;
  onToggleEditing: () => void;
  onChangeField: (field: keyof StudyStudentDetails, value: string) => void;
}

export function StudyDetailsTemplate({
  details,
  lessons,
  isEditing,
  notification = null,
  onBack,
  onToggleEditing,
  onChangeField,
}: StudyDetailsTemplateProps) {
  const isDark = useColorScheme() === 'dark';
  const backgroundColor = isDark ? '#0F172A' : '#F8FAFC';
  const headerColor = useThemeColor({}, 'tint');
  const [topNavBarHeight, setTopNavBarHeight] = useState(0);

  return (
    <View style={[styles.container, { backgroundColor: headerColor }]}>
      <StatusBar style="light" />
      <View style={[styles.header, { backgroundColor: headerColor }]}>
        <View onLayout={(event) => setTopNavBarHeight(event.nativeEvent.layout.height)}>
          <TopNavBar
            title="Estudio Bíblico"
            showLeftIcon
            showMenuIcon={false}
            onLeftIconPress={onBack}
          />
        </View>
      </View>
      <ScrollView
        style={[styles.scroll, { backgroundColor }]}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <StudyDetailsCard
          details={details}
          isEditing={isEditing}
          onToggleEditing={onToggleEditing}
          onChangeField={onChangeField}
        />
        <StudyLessonsTable lessons={lessons} />
      </ScrollView>
      {notification && topNavBarHeight > 0 && (
        <StatusToast
          key={`${notification.variant}-${notification.title}-${notification.message}`}
          title={notification.title}
          message={notification.message}
          variant={notification.variant}
          top={topNavBarHeight + 8}
          onDismiss={notification.onDismiss}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingBottom: 24,
  },
  scroll: {
    flex: 1,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    marginTop: -24,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 32,
  },
});
