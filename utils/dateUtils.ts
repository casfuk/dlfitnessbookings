import {
  format,
  startOfWeek,
  endOfWeek,
  addWeeks,
  subWeeks,
  eachDayOfInterval,
  isToday,
  isSameDay,
  parseISO,
  addMinutes,
  subHours,
  isWithinInterval,
  differenceInMinutes,
  startOfDay,
  endOfDay,
} from 'date-fns';
import { es, enUS } from 'date-fns/locale';
import { toZonedTime, fromZonedTime } from 'date-fns-tz';
import { TimeRange } from '@/types';
import i18n from '@/config/i18n';

// Europe/Madrid timezone constant
export const MADRID_TIMEZONE = 'Europe/Madrid';

/**
 * Get current date/time in Madrid timezone
 */
export const getMadridTime = (): Date => {
  return toZonedTime(new Date(), MADRID_TIMEZONE);
};

/**
 * Convert a date to Madrid timezone
 */
export const toMadridTime = (date: Date): Date => {
  return toZonedTime(date, MADRID_TIMEZONE);
};

/**
 * Convert a date from Madrid timezone to UTC
 */
export const fromMadridTime = (date: Date): Date => {
  return fromZonedTime(date, MADRID_TIMEZONE);
};

/**
 * Format date in "dd MMM" format (e.g., "15 Jan")
 */
export const formatDayMonth = (date: Date): string => {
  const madridDate = toMadridTime(date);
  return format(madridDate, 'dd MMM');
};

/**
 * Format time in 24h format "HH:mm"
 */
export const formatTime24h = (time: string): string => {
  // Input is already in "HH:MM" format, just ensure consistency
  return time;
};

/**
 * Format full date with day of week (e.g., "Monday, 15 Jan")
 */
export const formatFullDate = (date: Date): string => {
  const madridDate = toMadridTime(date);
  return format(madridDate, 'EEEE, dd MMM');
};

/**
 * Format date for display (e.g., "Today", "Tomorrow", or "Mon 15 Jan")
 */
export const formatDateDisplay = (date: Date): string => {
  const madridDate = toMadridTime(date);
  const madridNow = getMadridTime();

  if (isToday(madridDate)) {
    return 'Today';
  }

  const tomorrow = addMinutes(startOfDay(madridNow), 24 * 60);
  if (isSameDay(madridDate, tomorrow)) {
    return 'Tomorrow';
  }

  return format(madridDate, 'EEE dd MMM');
};

/**
 * Get the start of week (Monday) for a given date in Madrid timezone
 */
export const getWeekStart = (date: Date = new Date()): Date => {
  const madridDate = toMadridTime(date);
  return startOfWeek(madridDate, { weekStartsOn: 1 }); // 1 = Monday
};

/**
 * Get the end of week (Sunday) for a given date in Madrid timezone
 */
export const getWeekEnd = (date: Date = new Date()): Date => {
  const madridDate = toMadridTime(date);
  return endOfWeek(madridDate, { weekStartsOn: 1 });
};

/**
 * Get all days in a week (Mon-Sun) for a given date
 */
export const getWeekDays = (date: Date = new Date()): Date[] => {
  const weekStart = getWeekStart(date);
  const weekEnd = getWeekEnd(date);
  return eachDayOfInterval({ start: weekStart, end: weekEnd });
};

/**
 * Navigate to previous week
 */
export const getPreviousWeek = (currentDate: Date): Date => {
  return subWeeks(currentDate, 1);
};

/**
 * Navigate to next week
 */
export const getNextWeek = (currentDate: Date): Date => {
  return addWeeks(currentDate, 1);
};

/**
 * Check if a date is today in Madrid timezone
 */
export const isTodayMadrid = (date: Date): boolean => {
  const madridDate = toMadridTime(date);
  const madridNow = getMadridTime();
  return isToday(madridDate) && isSameDay(madridDate, madridNow);
};

/**
 * Check if two dates are the same day in Madrid timezone
 */
export const isSameDayMadrid = (date1: Date, date2: Date): boolean => {
  const madrid1 = toMadridTime(date1);
  const madrid2 = toMadridTime(date2);
  return isSameDay(madrid1, madrid2);
};

/**
 * Parse time string "HH:MM" and combine with date to create full Date object
 */
export const combineDateTime = (date: Date, timeString: string): Date => {
  const [hours, minutes] = timeString.split(':').map(Number);
  const madridDate = toMadridTime(date);
  const combined = new Date(madridDate);
  combined.setHours(hours, minutes, 0, 0);
  return combined;
};

/**
 * Check if current time is within check-in window
 * @param classStartTime - Class start date/time
 * @param minutesBefore - Minutes before class start (e.g., 15)
 * @param minutesAfter - Minutes after class start (e.g., 10)
 */
export const isWithinCheckInWindow = (
  classStartTime: Date,
  minutesBefore: number = 15,
  minutesAfter: number = 10
): boolean => {
  const now = getMadridTime();
  const madridClassStart = toMadridTime(classStartTime);
  const windowStart = subHours(madridClassStart, minutesBefore / 60);
  const windowEnd = addMinutes(madridClassStart, minutesAfter);

  return isWithinInterval(now, { start: windowStart, end: windowEnd });
};

/**
 * Check if cancellation is allowed (before cancellation window)
 * @param classStartTime - Class start date/time
 * @param windowHours - Hours before class when free cancellation ends (e.g., 3)
 */
export const canCancelFree = (
  classStartTime: Date,
  windowHours: number = 3
): boolean => {
  const now = getMadridTime();
  const madridClassStart = toMadridTime(classStartTime);
  const cancellationDeadline = subHours(madridClassStart, windowHours);

  return now < cancellationDeadline;
};

/**
 * Get minutes until class starts
 */
export const getMinutesUntilClass = (classStartTime: Date): number => {
  const now = getMadridTime();
  const madridClassStart = toMadridTime(classStartTime);
  return differenceInMinutes(madridClassStart, now);
};

/**
 * Check if a time falls within a specific time range
 * @param timeString - Time in "HH:MM" format
 * @param timeRange - 'morning' | 'afternoon' | 'evening' | 'all'
 */
export const isTimeInRange = (timeString: string, timeRange: TimeRange): boolean => {
  if (timeRange === 'all') return true;

  const [hours] = timeString.split(':').map(Number);

  const ranges = {
    morning: { start: 6, end: 12 },
    afternoon: { start: 12, end: 18 },
    evening: { start: 18, end: 23 },
  };

  const range = ranges[timeRange];
  return hours >= range.start && hours < range.end;
};

/**
 * Get date range for filtering (start and end of day in Madrid timezone)
 */
export const getDayRange = (date: Date): { start: Date; end: Date } => {
  const madridDate = toMadridTime(date);
  return {
    start: startOfDay(madridDate),
    end: endOfDay(madridDate),
  };
};

/**
 * Get week range for filtering
 */
export const getWeekRange = (date: Date = new Date()): { start: Date; end: Date } => {
  return {
    start: getWeekStart(date),
    end: getWeekEnd(date),
  };
};

/**
 * Format day of week abbreviation (e.g., "Mon", "Tue" or "Lun", "Mar")
 */
export const formatDayOfWeek = (date: Date): string => {
  const madridDate = toMadridTime(date);
  const locale = i18n.language === 'es' ? es : enUS;
  return format(madridDate, 'EEE', { locale });
};

/**
 * Format day number (e.g., "15")
 */
export const formatDayNumber = (date: Date): string => {
  const madridDate = toMadridTime(date);
  return format(madridDate, 'd');
};

/**
 * Check if class has already started
 */
export const hasClassStarted = (classStartTime: Date): boolean => {
  const now = getMadridTime();
  const madridClassStart = toMadridTime(classStartTime);
  return now >= madridClassStart;
};

/**
 * Check if class has ended
 */
export const hasClassEnded = (classEndTime: Date): boolean => {
  const now = getMadridTime();
  const madridClassEnd = toMadridTime(classEndTime);
  return now > madridClassEnd;
};
