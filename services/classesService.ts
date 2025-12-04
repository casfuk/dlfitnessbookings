import {
  collection,
  query,
  where,
  orderBy,
  getDocs,
  doc,
  getDoc,
  Timestamp,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { FitnessClass, ScheduleFilters } from '@/types';
import { isTimeInRange } from '@/utils/dateUtils';
import { hasAvailableSpots } from '@/utils/capacityUtils';

// In-memory cache for weeks (simple implementation)
const weekCache = new Map<string, { classes: FitnessClass[]; timestamp: number }>();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes

/**
 * Optimized: List sessions for a date range with optional filters
 * @param from - Start date
 * @param to - End date
 * @param locationId - Optional location filter (server-side)
 * @param coachId - Optional coach filter (applied client-side)
 * @param classType - Optional class type filter (applied client-side)
 */
export const listSessions = async (params: {
  from: Date;
  to: Date;
  locationId?: string;
  coachId?: string;
  classType?: string;
}): Promise<FitnessClass[]> => {
  const { from, to, locationId, coachId, classType } = params;

  // Generate cache key
  const cacheKey = `${from.toISOString()}_${to.toISOString()}_${locationId || 'all'}`;

  // Check cache
  const cached = weekCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    console.log('Using cached data for week');
    let classes = cached.classes;

    // Apply client-side filters
    if (coachId) classes = classes.filter((c) => c.instructor === coachId);
    if (classType) classes = classes.filter((c) => c.name === classType);

    return classes;
  }

  try {
    const classesRef = collection(db, 'classes');
    const constraints: QueryConstraint[] = [
      where('date', '>=', Timestamp.fromDate(from)),
      where('date', '<=', Timestamp.fromDate(to)),
    ];

    // Server-side location filter (more efficient)
    if (locationId) {
      constraints.push(where('location', '==', locationId));
    }

    constraints.push(orderBy('date', 'asc'));

    const q = query(classesRef, ...constraints);
    const querySnapshot = await getDocs(q);

    let classes: FitnessClass[] = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        date: data.date.toDate(),
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt?.toDate(),
      } as FitnessClass;
    });

    // Cache the result (before client-side filters)
    weekCache.set(cacheKey, { classes, timestamp: Date.now() });

    // Apply client-side filters
    if (coachId) classes = classes.filter((c) => c.instructor === coachId);
    if (classType) classes = classes.filter((c) => c.name === classType);

    return classes;
  } catch (error) {
    console.error('Error fetching classes:', error);
    throw error;
  }
};

/**
 * Clear cache (useful for force refresh)
 */
export const clearWeekCache = () => {
  weekCache.clear();
};

/**
 * Fetch fitness classes for a date range (legacy - for backward compatibility)
 */
export const fetchClassesForDateRange = async (
  startDate: Date,
  endDate: Date,
  filters?: ScheduleFilters
): Promise<FitnessClass[]> => {
  const classes = await listSessions({ from: startDate, to: endDate });

  // Apply filters
  if (filters) {
    return applyFilters(classes, filters);
  }

  return classes;
};

/**
 * Fetch a single fitness class by ID
 */
export const fetchClassById = async (classId: string): Promise<FitnessClass | null> => {
  try {
    const classRef = doc(db, 'classes', classId);
    const classDoc = await getDoc(classRef);

    if (!classDoc.exists()) {
      return null;
    }

    const data = classDoc.data();
    return {
      id: classDoc.id,
      ...data,
      date: data.date.toDate(),
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    } as FitnessClass;
  } catch (error) {
    console.error('Error fetching class:', error);
    throw error;
  }
};

/**
 * Apply filters to classes list
 */
export const applyFilters = (
  classes: FitnessClass[],
  filters: ScheduleFilters
): FitnessClass[] => {
  let filtered = [...classes];

  // Filter by location
  if (filters.locations.length > 0) {
    filtered = filtered.filter((c) => filters.locations.includes(c.location));
  }

  // Filter by coach
  if (filters.coaches.length > 0) {
    filtered = filtered.filter((c) => filters.coaches.includes(c.instructor));
  }

  // Filter by class type
  if (filters.classTypes.length > 0) {
    filtered = filtered.filter((c) => filters.classTypes.includes(c.name));
  }

  // Filter by intensity
  if (filters.intensities.length > 0) {
    filtered = filtered.filter(
      (c) => c.intensity && filters.intensities.includes(c.intensity)
    );
  }

  // Filter by time range
  if (filters.timeRanges.length > 0) {
    filtered = filtered.filter((c) =>
      filters.timeRanges.some((range) => isTimeInRange(c.startTime, range))
    );
  }

  // Filter by availability
  if (filters.showOnlyAvailable) {
    filtered = filtered.filter((c) => hasAvailableSpots(c));
  }

  return filtered;
};

/**
 * Get unique locations from classes
 */
export const getUniqueLocations = (classes: FitnessClass[]): string[] => {
  const locations = new Set<string>();
  classes.forEach((c) => {
    if (c.location) locations.add(c.location);
  });
  return Array.from(locations).sort();
};

/**
 * Get unique coaches from classes
 */
export const getUniqueCoaches = (classes: FitnessClass[]): string[] => {
  const coaches = new Set<string>();
  classes.forEach((c) => {
    if (c.instructor) coaches.add(c.instructor);
  });
  return Array.from(coaches).sort();
};

/**
 * Get unique class types from classes
 */
export const getUniqueClassTypes = (classes: FitnessClass[]): string[] => {
  const classTypes = new Set<string>();
  classes.forEach((c) => {
    if (c.name) classTypes.add(c.name);
  });
  return Array.from(classTypes).sort();
};

/**
 * Get unique intensities from classes
 */
export const getUniqueIntensities = (classes: FitnessClass[]): string[] => {
  const intensities = new Set<string>();
  classes.forEach((c) => {
    if (c.intensity) intensities.add(c.intensity);
  });
  return Array.from(intensities).sort();
};

/**
 * Calculate total available spots across all classes
 */
export const calculateTotalAvailableSpots = (classes: FitnessClass[]): number => {
  return classes.reduce((total, c) => {
    const spotsLeft = Math.max(0, c.capacity - c.bookedCount);
    return total + spotsLeft;
  }, 0);
};
