import React, { useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { addWeeks, format } from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { Colors } from '@/constants/colors';
import {
  getWeekDays,
  getWeekStart,
  getMadridTime,
  isTodayMadrid,
  isSameDayMadrid,
  formatDayOfWeek,
  formatDayNumber,
  toMadridTime,
} from '@/utils/dateUtils';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface WeekRibbonProps {
  currentWeekStart: Date;
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  onWeekChange: (newWeekStartDate: Date) => void;
  onGoToToday: () => void;
}

export default function WeekRibbon({
  currentWeekStart,
  selectedDate,
  onDateSelect,
  onWeekChange,
  onGoToToday,
}: WeekRibbonProps) {
  const { t, i18n } = useTranslation();

  // Get the correct date-fns locale based on current language
  const dateLocale = i18n.language === 'es' ? es : enUS;

  // Generate exactly 7 days from currentWeekStart
  const weekDays = useMemo(() => getWeekDays(currentWeekStart), [currentWeekStart]);

  // Check if we're on the current week and today is selected
  const today = getMadridTime();
  const todayWeekStart = getWeekStart(today);
  const isOnCurrentWeek = isSameDayMadrid(currentWeekStart, todayWeekStart);
  const isTodaySelected = isTodayMadrid(selectedDate);
  const isTodayButtonDisabled = isOnCurrentWeek && isTodaySelected;

  // Format week header with proper locale
  const weekHeader = useMemo(() => {
    const madridWeekStart = toMadridTime(currentWeekStart);
    return format(madridWeekStart, 'd MMM', { locale: dateLocale });
  }, [currentWeekStart, dateLocale]);

  const handlePreviousWeek = () => {
    const previousWeek = addWeeks(currentWeekStart, -1);
    onWeekChange(previousWeek);
  };

  const handleNextWeek = () => {
    const nextWeek = addWeeks(currentWeekStart, 1);
    onWeekChange(nextWeek);
  };

  return (
    <View style={styles.container}>
      {/* Header Row: Arrows + Week Label + Today Button */}
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.arrowButton}
          onPress={handlePreviousWeek}
          accessibilityLabel={t('schedule.previousWeek')}
          accessibilityRole="button"
        >
          <IconSymbol name="chevron.left" size={20} color={Colors.primary} />
        </TouchableOpacity>

        <View style={styles.weekLabelContainer}>
          <Text style={styles.weekLabel}>{t('schedule.weekOf')} {weekHeader}</Text>
        </View>

        <TouchableOpacity
          style={styles.arrowButton}
          onPress={handleNextWeek}
          accessibilityLabel={t('schedule.nextWeek')}
          accessibilityRole="button"
        >
          <IconSymbol name="chevron.right" size={20} color={Colors.primary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.todayButton,
            isTodayButtonDisabled && styles.todayButtonDisabled
          ]}
          onPress={onGoToToday}
          disabled={isTodayButtonDisabled}
          accessibilityLabel="Go to today"
          accessibilityRole="button"
        >
          <Text style={[
            styles.todayButtonText,
            isTodayButtonDisabled && styles.todayButtonTextDisabled
          ]}>
            {t('schedule.today')}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Days Row */}
      <View style={styles.daysRow}>
        {weekDays.map((day, index) => {
          const isToday = isTodayMadrid(day);
          const isSelected = isSameDayMadrid(day, selectedDate);
          const dayOfWeek = formatDayOfWeek(day);
          const dayNumber = formatDayNumber(day);

          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.dayButton,
                isToday && styles.todayDayButton,
                isSelected && styles.selectedDayButton,
              ]}
              onPress={() => onDateSelect(day)}
              accessibilityLabel={`${dayOfWeek} ${dayNumber}${isToday ? ' (Today)' : ''}`}
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
            >
              <Text
                style={[
                  styles.dayOfWeek,
                  isToday && styles.todayDayText,
                  isSelected && styles.selectedDayText,
                ]}
              >
                {dayOfWeek}
              </Text>
              <Text
                style={[
                  styles.dayNumber,
                  isToday && styles.todayDayText,
                  isSelected && styles.selectedDayText,
                ]}
              >
                {dayNumber}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.white,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    minHeight: 36,
  },
  arrowButton: {
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 8,
  },
  weekLabelContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
  },
  weekLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.black,
    letterSpacing: 0.2,
  },
  todayButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.primary,
    marginLeft: 8,
  },
  todayButtonDisabled: {
    backgroundColor: Colors.lightGray,
    opacity: 0.5,
  },
  todayButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.white,
  },
  todayButtonTextDisabled: {
    color: Colors.darkGray,
  },
  daysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 4,
  },
  dayButton: {
    flex: 1,
    minHeight: 56,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'transparent',
  },
  todayDayButton: {
    backgroundColor: Colors.lightGray,
  },
  selectedDayButton: {
    backgroundColor: Colors.primary,
  },
  dayOfWeek: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
  },
  todayDayText: {
    color: Colors.black,
  },
  selectedDayText: {
    color: Colors.white,
  },
});
