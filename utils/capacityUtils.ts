import { CapacityBadgeColor, CapacityInfo, FitnessClass } from '@/types';

/**
 * Calculate capacity information for a fitness class
 */
export const calculateCapacity = (fitnessClass: FitnessClass): CapacityInfo => {
  const { capacity, bookedCount } = fitnessClass;
  const spotsLeft = Math.max(0, capacity - bookedCount);
  const percentage = capacity > 0 ? (spotsLeft / capacity) * 100 : 0;
  const badgeColor = getCapacityBadgeColor(percentage, fitnessClass.isClosed);

  return {
    spotsLeft,
    capacity,
    percentage,
    badgeColor,
  };
};

/**
 * Determine badge color based on availability percentage
 * - Green: >30% spots left
 * - Amber: 1-30% spots left
 * - Red: Full (0 spots)
 * - Grey: Closed for booking
 */
export const getCapacityBadgeColor = (
  percentage: number,
  isClosed?: boolean
): CapacityBadgeColor => {
  if (isClosed) return 'grey';
  if (percentage === 0) return 'red';
  if (percentage <= 30) return 'amber';
  return 'green';
};

/**
 * Get capacity badge label text
 */
export const getCapacityBadgeLabel = (capacityInfo: CapacityInfo): string => {
  const { spotsLeft, capacity, badgeColor } = capacityInfo;

  if (badgeColor === 'grey') return 'Closed';
  if (badgeColor === 'red') return 'Full';
  return `${spotsLeft}/${capacity}`;
};

/**
 * Check if a class has available spots
 */
export const hasAvailableSpots = (fitnessClass: FitnessClass): boolean => {
  const { capacity, bookedCount, isClosed } = fitnessClass;
  if (isClosed) return false;
  return bookedCount < capacity;
};

/**
 * Check if a class is full
 */
export const isClassFull = (fitnessClass: FitnessClass): boolean => {
  const { capacity, bookedCount } = fitnessClass;
  return bookedCount >= capacity;
};

/**
 * Get capacity color for UI styling
 */
export const getCapacityColor = (badgeColor: CapacityBadgeColor): string => {
  const colors: Record<CapacityBadgeColor, string> = {
    green: '#34C759', // Success green
    amber: '#FF9500', // Warning orange
    red: '#FF3B30',   // Error red
    grey: '#8E8E93',  // Disabled grey
  };
  return colors[badgeColor];
};

/**
 * Get capacity background color (lighter shade for badges)
 */
export const getCapacityBackgroundColor = (badgeColor: CapacityBadgeColor): string => {
  const colors: Record<CapacityBadgeColor, string> = {
    green: '#E8F8ED',  // Light green
    amber: '#FFF4E5',  // Light orange
    red: '#FFEBEA',    // Light red
    grey: '#F2F2F7',   // Light grey
  };
  return colors[badgeColor];
};
