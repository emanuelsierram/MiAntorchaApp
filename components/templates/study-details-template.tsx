import { StudyDetailsCard } from '@/components/organisms/study-details-card';
import { AddLessonFormData, AddLessonModal } from '@/components/organisms/add-lesson-modal';
import { StudyLessonsTable } from '@/components/organisms/study-lessons-table';
import { TopNavBar } from '@/components/organisms/top-nav-bar';
import { StatusToast, StatusToastVariant } from '@/components/molecules/status-toast';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import { useThemeColor } from '@/src/hooks/use-theme-color';
import { StudyLessonResponse, StudyStudentDetails } from '@/src/types/study';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';

interface StudyDetailsNotification {
  title: string;
  message: string;
  variant: StatusToastVariant;
  onDismiss: () => void;
}

interface StudyDetailsTemplateProps {
  details: StudyStudentDetails;
  lessons: StudyLessonResponse[];
  isLoadingLessons: boolean;
  lessonLoadError: string | null;
  canRegisterLesson: boolean;
  isRegisteringLesson: boolean;
  nextLessonNumber: number;
  isEditing: boolean;
  isLessonModalVisible: boolean;
  lessonToEdit: StudyLessonResponse | null;
  lessonSubmitError: string | null;
  isUpdatingStudy: boolean;
  notification?: StudyDetailsNotification | null;
  onBack: () => void;
  onToggleEditing: () => void;
  onChangeField: (field: keyof StudyStudentDetails, value: string) => void;
  onOpenAddLesson: () => void;
  onCloseLessonModal: () => void;
  onSelectLesson: (lesson: StudyLessonResponse) => void;
  onAddLesson: (data: AddLessonFormData) => Promise<boolean>;
  onRetryLessons: () => void;
}

export function StudyDetailsTemplate({
  details,
  lessons,
  isLoadingLessons,
  lessonLoadError,
  canRegisterLesson,
  isRegisteringLesson,
  nextLessonNumber,
  isEditing,
  isLessonModalVisible,
  lessonToEdit,
  lessonSubmitError,
  isUpdatingStudy,
  notification = null,
  onBack,
  onToggleEditing,
  onChangeField,
  onOpenAddLesson,
  onCloseLessonModal,
  onSelectLesson,
  onAddLesson,
  onRetryLessons,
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
        <StudyLessonsTable
          lessons={lessons}
          isLoading={isLoadingLessons}
          loadError={lessonLoadError}
          canRegisterLesson={canRegisterLesson}
          isRegisteringLesson={isRegisteringLesson}
          onRegisterLesson={onOpenAddLesson}
          onSelectLesson={onSelectLesson}
          onRetryLoad={onRetryLessons}
        />
      </ScrollView>
      <AddLessonModal
        key={lessonToEdit?.id ?? 'new-lesson'}
        visible={isLessonModalVisible}
        lesson={lessonToEdit}
        lessonNumber={lessonToEdit?.contadorSemana ?? nextLessonNumber}
        isSubmitting={isRegisteringLesson}
        submitError={lessonSubmitError}
        onClose={onCloseLessonModal}
        onSubmit={onAddLesson}
      />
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
      {isUpdatingStudy && (
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Actualizando estudio bíblico"
          style={styles.updatingOverlay}
        >
          <View style={styles.updatingLoaderCard}>
            <ActivityIndicator color={headerColor} size="large" />
          </View>
        </View>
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
  updatingOverlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  updatingLoaderCard: {
    width: 88,
    height: 88,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
