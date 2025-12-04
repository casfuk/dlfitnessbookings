import React, { useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Alert, ActivityIndicator, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
import { hasActivePass } from '@/services/membershipService';
import {
  FitnessClass,
  Booking,
  WaitlistEntry,
  ScheduleFilters,
  UserClassState,
  BookingAction,
} from '@/types';
import {
  fetchClassesForDateRange,
  getUniqueLocations,
  getUniqueCoaches,
  getUniqueClassTypes,
  getUniqueIntensities,
  calculateTotalAvailableSpots,
} from '@/services/classesService';
import {
  bookClass,
  cancelBooking,
  joinWaitlist,
  leaveWaitlist,
  checkInToClass,
  fetchUserBookings,
  fetchUserWaitlist,
} from '@/services/bookingService';
import {
  getMadridTime,
  getWeekRange,
  getWeekStart,
  combineDateTime,
  isWithinCheckInWindow,
  isSameDayMadrid,
} from '@/utils/dateUtils';
import WeekRibbon from '@/components/schedule/WeekRibbon';
import StickyBar from '@/components/schedule/StickyBar';
import DayListView from '@/components/schedule/DayListView';
import FilterModal from '@/components/schedule/FilterModal';
import SessionDetailSheet from '@/components/schedule/SessionDetailSheet';

const EMPTY_FILTERS: ScheduleFilters = {
  locations: [],
  coaches: [],
  classTypes: [],
  timeRanges: [],
  showOnlyAvailable: false,
  intensities: [],
};

export default function ScheduleScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();

  // State
  const [currentWeekStart, setCurrentWeekStart] = useState<Date>(
    getWeekStart(getMadridTime())
  );
  const [selectedDate, setSelectedDate] = useState<Date>(getMadridTime());
  const [classes, setClasses] = useState<FitnessClass[]>([]);
  const [allClasses, setAllClasses] = useState<FitnessClass[]>([]);
  const [userBookings, setUserBookings] = useState<Booking[]>([]);
  const [userWaitlist, setUserWaitlist] = useState<WaitlistEntry[]>([]);
  const [filters, setFilters] = useState<ScheduleFilters>(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const [detailSheetVisible, setDetailSheetVisible] = useState(false);
  const [selectedClass, setSelectedClass] = useState<FitnessClass | null>(null);

  // Filter options
  const [availableLocations, setAvailableLocations] = useState<string[]>([]);
  const [availableCoaches, setAvailableCoaches] = useState<string[]>([]);
  const [availableClassTypes, setAvailableClassTypes] = useState<string[]>([]);
  const [availableIntensities, setAvailableIntensities] = useState<string[]>([]);

  // Load data
  const loadData = useCallback(async (showRefreshIndicator = false) => {
    if (!user) return;

    try {
      if (showRefreshIndicator) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const weekRange = getWeekRange(currentWeekStart);

      // Fetch classes and user data in parallel
      const [fetchedClasses, bookings, waitlist] = await Promise.all([
        fetchClassesForDateRange(weekRange.start, weekRange.end),
        fetchUserBookings(user.uid),
        fetchUserWaitlist(user.uid),
      ]);

      setAllClasses(fetchedClasses);
      setClasses(fetchedClasses);
      setUserBookings(bookings);
      setUserWaitlist(waitlist);

      // Extract filter options
      setAvailableLocations(getUniqueLocations(fetchedClasses));
      setAvailableCoaches(getUniqueCoaches(fetchedClasses));
      setAvailableClassTypes(getUniqueClassTypes(fetchedClasses));
      setAvailableIntensities(getUniqueIntensities(fetchedClasses));
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('schedule.bookingError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user, currentWeekStart, t]);

  // Initial load and reload on date change
  useEffect(() => {
    loadData();
  }, [loadData]);

  // Handle week change (arrow buttons - move exactly one week)
  const handleWeekChange = (newWeekStart: Date) => {
    setCurrentWeekStart(newWeekStart);
    // Keep selected date if it's still in the visible week, otherwise clear selection
    const weekEnd = new Date(newWeekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    if (selectedDate < newWeekStart || selectedDate > weekEnd) {
      setSelectedDate(newWeekStart);
    }
  };

  // Handle date selection (clicking a day chip)
  const handleDateSelect = (date: Date) => {
    setSelectedDate(date);
  };

  // Handle "Today" button
  const handleGoToToday = () => {
    const today = getMadridTime();
    const todayWeekStart = getWeekStart(today);
    setCurrentWeekStart(todayWeekStart);
    setSelectedDate(today);
  };

  // Handle filters
  const handleApplyFilters = (newFilters: ScheduleFilters) => {
    setFilters(newFilters);
    // Apply filters to classes
    const { applyFilters } = require('@/services/classesService');
    const filteredClasses = applyFilters(allClasses, newFilters);
    setClasses(filteredClasses);
  };

  const handleClearFilters = () => {
    setFilters(EMPTY_FILTERS);
    setClasses(allClasses);
  };

  const hasActiveFilters =
    filters.locations.length > 0 ||
    filters.coaches.length > 0 ||
    filters.classTypes.length > 0 ||
    filters.timeRanges.length > 0 ||
    filters.intensities.length > 0 ||
    filters.showOnlyAvailable;

  // Get user's class state
  const getUserClassState = (classId: string): UserClassState => {
    const booking = userBookings.find(
      (b) => b.classId === classId && b.status === 'confirmed'
    );
    const waitlistEntry = userWaitlist.find((w) => w.classId === classId);
    const fitnessClass = classes.find((c) => c.id === classId);

    const canCheckIn =
      booking &&
      fitnessClass &&
      isWithinCheckInWindow(combineDateTime(fitnessClass.date, fitnessClass.startTime));

    return {
      hasBooking: !!booking,
      bookingId: booking?.id,
      isOnWaitlist: !!waitlistEntry,
      waitlistId: waitlistEntry?.id,
      waitlistPosition: waitlistEntry?.position,
      canCheckIn: !!canCheckIn,
      isCheckedIn: booking?.checkedIn || false,
    };
  };

  // Handle card press to open detail sheet
  const handleCardPress = (fitnessClass: FitnessClass) => {
    setSelectedClass(fitnessClass);
    setDetailSheetVisible(true);
  };

  // Handle action from detail sheet
  const handleDetailSheetAction = async (action: BookingAction) => {
    if (!selectedClass) return;
    setDetailSheetVisible(false);

    // Small delay for better UX (sheet closes smoothly)
    setTimeout(() => {
      handleActionPress(action, selectedClass.id);
    }, 300);
  };

  // Handle booking actions
  const handleActionPress = async (action: BookingAction, classId: string) => {
    if (!user) {
      Alert.alert(t('common.error'), 'Please log in to book classes');
      return;
    }

    const fitnessClass = classes.find((c) => c.id === classId);
    if (!fitnessClass) return;

    setActionLoading(true);

    try {
      switch (action) {
        case 'book':
          await handleBookClass(fitnessClass);
          break;
        case 'booked':
          await handleCancelBooking(fitnessClass);
          break;
        case 'join-waitlist':
          await handleJoinWaitlist(fitnessClass);
          break;
        case 'on-waitlist':
          await handleLeaveWaitlist(fitnessClass);
          break;
        case 'check-in':
          await handleCheckIn(fitnessClass);
          break;
      }
    } catch (error: any) {
      // Error already handled in individual functions
    } finally {
      setActionLoading(false);
    }
  };

  const handleBookClass = async (fitnessClass: FitnessClass) => {
    if (!user) {
      setActionLoading(false);
      return;
    }

    // Check if user has an active pass
    const hasPass = await hasActivePass(user.uid);

    if (!hasPass) {
      setActionLoading(false);
      Alert.alert(
        t('schedule.passRequired'),
        'You need an active membership to book classes',
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: 'View Plans',
            onPress: () => router.push('/(onboarding)/join'),
          },
        ]
      );
      return;
    }

    try {
      await bookClass(user.uid, user.email!, user.displayName || 'User', fitnessClass);
      Alert.alert(t('common.success'), t('schedule.bookingSuccess'));
      await loadData(true);
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('schedule.bookingError'));
    }
  };

  const handleCancelBooking = async (fitnessClass: FitnessClass) => {
    const userState = getUserClassState(fitnessClass.id);
    if (!userState.bookingId) {
      setActionLoading(false);
      return;
    }

    const classStartTime = combineDateTime(fitnessClass.date, fitnessClass.startTime);

    Alert.alert(
      t('schedule.cancelBookingConfirm'),
      t('schedule.cancelBookingMessage'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('common.ok'),
          style: 'destructive',
          onPress: async () => {
            try {
              await cancelBooking(
                userState.bookingId!,
                fitnessClass.id,
                classStartTime
              );
              Alert.alert(t('common.success'), t('schedule.cancelSuccess'));
              await loadData(true);
            } catch (error: any) {
              Alert.alert(t('common.error'), error.message || t('schedule.cancelError'));
            }
          },
        },
      ]
    );
  };

  const handleJoinWaitlist = async (fitnessClass: FitnessClass) => {
    if (!user) {
      setActionLoading(false);
      return;
    }

    // Check if user has an active pass
    const hasPass = await hasActivePass(user.uid);

    if (!hasPass) {
      setActionLoading(false);
      Alert.alert(
        t('schedule.passRequired'),
        'You need an active membership to join waitlists',
        [
          { text: t('common.cancel'), style: 'cancel' },
          {
            text: 'View Plans',
            onPress: () => router.push('/(onboarding)/join'),
          },
        ]
      );
      return;
    }

    try {
      await joinWaitlist(
        user.uid,
        user.email!,
        user.displayName || 'User',
        fitnessClass
      );
      Alert.alert(t('common.success'), t('schedule.waitlistSuccess'));
      await loadData(true);
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('schedule.waitlistError'));
    }
  };

  const handleLeaveWaitlist = async (fitnessClass: FitnessClass) => {
    const userState = getUserClassState(fitnessClass.id);
    if (!userState.waitlistId) {
      setActionLoading(false);
      return;
    }

    Alert.alert(
      t('schedule.leaveWaitlistConfirm'),
      t('schedule.leaveWaitlistMessage'),
      [
        {
          text: t('common.cancel'),
          style: 'cancel',
        },
        {
          text: t('common.ok'),
          style: 'destructive',
          onPress: async () => {
            try {
              await leaveWaitlist(userState.waitlistId!, fitnessClass.id);
              Alert.alert(t('common.success'), 'Left waitlist successfully');
              await loadData(true);
            } catch (error: any) {
              Alert.alert(t('common.error'), error.message || 'Failed to leave waitlist');
            }
          },
        },
      ]
    );
  };

  const handleCheckIn = async (fitnessClass: FitnessClass) => {
    const userState = getUserClassState(fitnessClass.id);
    if (!userState.bookingId) {
      setActionLoading(false);
      return;
    }

    try {
      await checkInToClass(userState.bookingId);
      Alert.alert(t('common.success'), t('schedule.checkInSuccess'));
      await loadData(true);
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message || t('schedule.checkInError'));
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer} edges={['top', 'bottom']}>
        <StatusBar barStyle="dark-content" />
        <ActivityIndicator size="large" color={Colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <WeekRibbon
        currentWeekStart={currentWeekStart}
        selectedDate={selectedDate}
        onDateSelect={handleDateSelect}
        onWeekChange={handleWeekChange}
        onGoToToday={handleGoToToday}
      />

      <StickyBar
        selectedDate={selectedDate}
        totalSessions={classes.length}
        totalAvailableSpots={calculateTotalAvailableSpots(classes)}
        hasActiveFilters={hasActiveFilters}
        onClearFilters={handleClearFilters}
        onFilterPress={() => setFilterModalVisible(true)}
      />

      <DayListView
        classes={classes}
        selectedDate={selectedDate}
        getUserClassState={getUserClassState}
        onCardPress={handleCardPress}
        onActionPress={handleActionPress}
        loading={actionLoading}
        refreshing={refreshing}
        onRefresh={() => loadData(true)}
      />

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        filters={filters}
        onApplyFilters={handleApplyFilters}
        availableLocations={availableLocations}
        availableCoaches={availableCoaches}
        availableClassTypes={availableClassTypes}
        availableIntensities={availableIntensities}
      />

      <SessionDetailSheet
        visible={detailSheetVisible}
        onClose={() => setDetailSheetVisible(false)}
        fitnessClass={selectedClass}
        userState={selectedClass ? getUserClassState(selectedClass.id) : {
          hasBooking: false,
          isOnWaitlist: false,
          canCheckIn: false,
          isCheckedIn: false,
        }}
        onActionPress={handleDetailSheetAction}
        loading={actionLoading}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.background,
  },
});
