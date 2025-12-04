import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  SectionList,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FitnessClass, UserClassState, BookingAction } from '@/types';
import SessionCard from './SessionCard';
import { formatFullDate, isSameDayMadrid, getMadridTime, combineDateTime } from '@/utils/dateUtils';

interface DaySection {
  title: string;
  date: Date;
  data: FitnessClass[];
}

interface DayListViewProps {
  classes: FitnessClass[];
  selectedDate: Date;
  getUserClassState: (classId: string) => UserClassState;
  onCardPress: (fitnessClass: FitnessClass) => void; // Tap card to open detail sheet
  onActionPress: (action: BookingAction, classId: string) => void;
  loading?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  emptyMessage?: string;
}

export default function DayListView({
  classes,
  selectedDate,
  getUserClassState,
  onCardPress,
  onActionPress,
  loading = false,
  refreshing = false,
  onRefresh,
  emptyMessage,
}: DayListViewProps) {
  const { t } = useTranslation();

  const sectionListRef = useRef<SectionList<FitnessClass, DaySection>>(null);
  const now = getMadridTime();

  // Helper to check if a class is in the past
  const isClassPast = (fitnessClass: FitnessClass): boolean => {
    const classDateTime = combineDateTime(fitnessClass.date, fitnessClass.endTime);
    return classDateTime < now;
  };

  // Group classes by date and sort: upcoming first (soonest → latest), then past (newest → oldest)
  const sections = React.useMemo(() => {
    const currentTime = getMadridTime();
    const grouped = new Map<string, FitnessClass[]>();

    classes.forEach((fitnessClass) => {
      const dateKey = fitnessClass.date.toISOString().split('T')[0];
      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(fitnessClass);
    });

    // Sort classes within each day and separate past from upcoming
    const upcomingSections: DaySection[] = [];
    const pastSections: DaySection[] = [];

    grouped.forEach((dayClasses, dateKey) => {
      const sortedClasses = dayClasses.sort((a, b) => {
        return a.startTime.localeCompare(b.startTime);
      });

      // Check if all classes in this day are past
      const allPast = sortedClasses.every((c) => {
        const classDateTime = combineDateTime(c.date, c.endTime);
        return classDateTime < currentTime;
      });

      const section: DaySection = {
        title: formatFullDate(sortedClasses[0].date),
        date: sortedClasses[0].date,
        data: sortedClasses,
      };

      if (allPast) {
        pastSections.push(section);
      } else {
        upcomingSections.push(section);
      }
    });

    // Sort upcoming (soonest → latest)
    upcomingSections.sort((a, b) => a.date.getTime() - b.date.getTime());

    // Sort past (newest → oldest)
    pastSections.sort((a, b) => b.date.getTime() - a.date.getTime());

    // Combine: upcoming first, then past
    return [...upcomingSections, ...pastSections];
  }, [classes]);

  // Auto-scroll to next upcoming class
  useEffect(() => {
    if (sections.length === 0) return;

    // Find the first upcoming class
    let firstUpcomingIndex = { sectionIndex: -1, itemIndex: -1 };

    for (let sectionIndex = 0; sectionIndex < sections.length; sectionIndex++) {
      const section = sections[sectionIndex];
      for (let itemIndex = 0; itemIndex < section.data.length; itemIndex++) {
        const classItem = section.data[itemIndex];
        if (!isClassPast(classItem)) {
          firstUpcomingIndex = { sectionIndex, itemIndex };
          break;
        }
      }
      if (firstUpcomingIndex.sectionIndex !== -1) break;
    }

    // Scroll to first upcoming class with a slight delay for proper rendering
    if (firstUpcomingIndex.sectionIndex !== -1) {
      setTimeout(() => {
        sectionListRef.current?.scrollToLocation({
          sectionIndex: firstUpcomingIndex.sectionIndex,
          itemIndex: firstUpcomingIndex.itemIndex,
          animated: true,
          viewPosition: 0.1, // Show at 10% from top
        });
      }, 100);
    }
  }, [sections]);

  const renderSectionHeader = ({ section }: { section: DaySection }) => {
    const isToday = isSameDayMadrid(section.date, new Date());

    return (
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          {section.title}
          {isToday && (
            <Text style={styles.todayBadge}> • {t('schedule.today')}</Text>
          )}
        </Text>
        <Text style={styles.sectionSubtitle}>
          {section.data.length} {section.data.length === 1 ? t('schedule.class') : t('schedule.classes')}
        </Text>
      </View>
    );
  };

  const renderItem = ({ item }: { item: FitnessClass }) => {
    const userState = getUserClassState(item.id);
    return (
      <SessionCard
        fitnessClass={item}
        userState={userState}
        onPress={onCardPress}
        onActionPress={onActionPress}
        loading={loading}
      />
    );
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>{t('schedule.noClasses')}</Text>
      <Text style={styles.emptyMessage}>
        {emptyMessage || t('schedule.noClassesMessage')}
      </Text>
    </View>
  );

  return (
    <SectionList
      sections={sections}
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.contentContainer}
      stickySectionHeadersEnabled={false}
      ListEmptyComponent={renderEmpty}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            colors={[Colors.primary]}
          />
        ) : undefined
      }
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      initialNumToRender={10}
      windowSize={10}
    />
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    paddingBottom: 24,
  },
  sectionHeader: {
    backgroundColor: Colors.background,
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 4,
  },
  todayBadge: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
    paddingTop: 80,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: 16,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 24,
  },
});
