import {
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  runTransaction,
  increment,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { Booking, WaitlistEntry, FitnessClass, BookingConfig } from '@/types';
import { canCancelFree, combineDateTime } from '@/utils/dateUtils';

// Default booking configuration
export const DEFAULT_BOOKING_CONFIG: BookingConfig = {
  cancellationWindowHours: 3,
  checkInWindowMinutesBefore: 15,
  checkInWindowMinutesAfter: 10,
  waitlistPromotionGraceMinutes: 30,
};

/**
 * Optimized: Get user bookings for specific session IDs (visible sessions only)
 * This is much faster than fetching all user bookings when we only need to check visible sessions
 */
export const getUserBookings = async (params: {
  userId: string;
  sessionIds: string[];
}): Promise<Booking[]> => {
  const { userId, sessionIds } = params;

  if (sessionIds.length === 0) return [];

  try {
    // Firestore 'in' query limit is 10, so batch if needed
    const batches: string[][] = [];
    for (let i = 0; i < sessionIds.length; i += 10) {
      batches.push(sessionIds.slice(i, i + 10));
    }

    const allBookings: Booking[] = [];

    for (const batch of batches) {
      const bookingsRef = collection(db, 'bookings');
      const q = query(
        bookingsRef,
        where('userId', '==', userId),
        where('classId', 'in', batch),
        where('status', 'in', ['confirmed', 'checked-in'])
      );
      const querySnapshot = await getDocs(q);

      const batchBookings = querySnapshot.docs.map((doc) => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          classDate: data.classDate.toDate(),
          bookedAt: data.bookedAt.toDate(),
          cancelledAt: data.cancelledAt?.toDate(),
          checkInTime: data.checkInTime?.toDate(),
        } as Booking;
      });

      allBookings.push(...batchBookings);
    }

    return allBookings;
  } catch (error) {
    console.error('Error fetching user bookings:', error);
    throw error;
  }
};

/**
 * Fetch all user bookings (legacy - use getUserBookings for visible sessions only)
 */
export const fetchUserBookings = async (userId: string): Promise<Booking[]> => {
  try {
    const bookingsRef = collection(db, 'bookings');
    const q = query(bookingsRef, where('userId', '==', userId));
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        classDate: data.classDate.toDate(),
        bookedAt: data.bookedAt.toDate(),
        cancelledAt: data.cancelledAt?.toDate(),
        checkInTime: data.checkInTime?.toDate(),
      } as Booking;
    });
  } catch (error) {
    console.error('Error fetching bookings:', error);
    throw error;
  }
};

/**
 * Fetch user's waitlist entries
 */
export const fetchUserWaitlist = async (userId: string): Promise<WaitlistEntry[]> => {
  try {
    const waitlistRef = collection(db, 'waitlist');
    const q = query(
      waitlistRef,
      where('userId', '==', userId),
      where('isPromoted', '==', false)
    );
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        ...data,
        classDate: data.classDate.toDate(),
        joinedAt: data.joinedAt.toDate(),
        promotedAt: data.promotedAt?.toDate(),
        promotionExpiresAt: data.promotionExpiresAt?.toDate(),
      } as WaitlistEntry;
    });
  } catch (error) {
    console.error('Error fetching waitlist:', error);
    throw error;
  }
};

/**
 * Book a class
 */
export const bookClass = async (
  userId: string,
  userEmail: string,
  userName: string,
  fitnessClass: FitnessClass
): Promise<string> => {
  try {
    // Use transaction to ensure atomic operation
    const bookingId = await runTransaction(db, async (transaction) => {
      // Re-fetch class to check current capacity
      const classRef = doc(db, 'classes', fitnessClass.id);
      const classDoc = await transaction.get(classRef);

      if (!classDoc.exists()) {
        throw new Error('Class not found');
      }

      const currentClass = classDoc.data() as FitnessClass;

      // Check if class is full
      if (currentClass.bookedCount >= currentClass.capacity) {
        throw new Error('Class is full');
      }

      // Check if user already has a booking
      const bookingsRef = collection(db, 'bookings');
      const existingBookingQuery = query(
        bookingsRef,
        where('userId', '==', userId),
        where('classId', '==', fitnessClass.id),
        where('status', '==', 'confirmed')
      );
      const existingBookings = await getDocs(existingBookingQuery);

      if (!existingBookings.empty) {
        throw new Error('You already have a booking for this class');
      }

      // Create booking
      const bookingData: Omit<Booking, 'id'> = {
        userId,
        classId: fitnessClass.id,
        userEmail,
        userName,
        className: fitnessClass.name,
        classDate: fitnessClass.date,
        classStartTime: fitnessClass.startTime,
        creditsUsed: fitnessClass.creditsRequired,
        status: 'confirmed',
        bookedAt: new Date(),
        checkedIn: false,
      };

      const newBookingRef = doc(collection(db, 'bookings'));
      transaction.set(newBookingRef, {
        ...bookingData,
        classDate: Timestamp.fromDate(bookingData.classDate),
        bookedAt: Timestamp.fromDate(bookingData.bookedAt),
      });

      // Update class bookedCount
      transaction.update(classRef, {
        bookedCount: increment(1),
      });

      // TODO: Deduct credits from user (implement when user credit system is ready)

      return newBookingRef.id;
    });

    return bookingId;
  } catch (error) {
    console.error('Error booking class:', error);
    throw error;
  }
};

/**
 * Cancel a booking
 */
export const cancelBooking = async (
  bookingId: string,
  classId: string,
  classStartTime: Date,
  config: BookingConfig = DEFAULT_BOOKING_CONFIG
): Promise<void> => {
  try {
    await runTransaction(db, async (transaction) => {
      const bookingRef = doc(db, 'bookings', bookingId);
      const classRef = doc(db, 'classes', classId);

      const bookingDoc = await transaction.get(bookingRef);
      if (!bookingDoc.exists()) {
        throw new Error('Booking not found');
      }

      const isFreeCancellation = canCancelFree(
        classStartTime,
        config.cancellationWindowHours
      );

      // Update booking status
      transaction.update(bookingRef, {
        status: 'cancelled',
        cancelledAt: Timestamp.fromDate(new Date()),
        isLateCancellation: !isFreeCancellation,
      });

      // Decrease class bookedCount
      transaction.update(classRef, {
        bookedCount: increment(-1),
      });

      // TODO: Refund credits if free cancellation (implement when credit system is ready)
      // TODO: Auto-promote next person on waitlist (implement in a separate function)
    });
  } catch (error) {
    console.error('Error cancelling booking:', error);
    throw error;
  }
};

/**
 * Join waitlist
 */
export const joinWaitlist = async (
  userId: string,
  userEmail: string,
  userName: string,
  fitnessClass: FitnessClass
): Promise<string> => {
  try {
    // Check if user already on waitlist
    const waitlistRef = collection(db, 'waitlist');
    const existingQuery = query(
      waitlistRef,
      where('userId', '==', userId),
      where('classId', '==', fitnessClass.id),
      where('isPromoted', '==', false)
    );
    const existingEntries = await getDocs(existingQuery);

    if (!existingEntries.empty) {
      throw new Error('You are already on the waitlist for this class');
    }

    // Get current waitlist count for this class
    const classWaitlistQuery = query(
      waitlistRef,
      where('classId', '==', fitnessClass.id),
      where('isPromoted', '==', false)
    );
    const waitlistDocs = await getDocs(classWaitlistQuery);
    const position = waitlistDocs.size + 1;

    // Create waitlist entry
    const waitlistData: Omit<WaitlistEntry, 'id'> = {
      userId,
      classId: fitnessClass.id,
      userEmail,
      userName,
      className: fitnessClass.name,
      classDate: fitnessClass.date,
      classStartTime: fitnessClass.startTime,
      position,
      joinedAt: new Date(),
      isPromoted: false,
      notificationSent: false,
    };

    const docRef = await addDoc(collection(db, 'waitlist'), {
      ...waitlistData,
      classDate: Timestamp.fromDate(waitlistData.classDate),
      joinedAt: Timestamp.fromDate(waitlistData.joinedAt),
    });

    // Update class waitlistCount
    const classRef = doc(db, 'classes', fitnessClass.id);
    await updateDoc(classRef, {
      waitlistCount: increment(1),
    });

    return docRef.id;
  } catch (error) {
    console.error('Error joining waitlist:', error);
    throw error;
  }
};

/**
 * Leave waitlist
 */
export const leaveWaitlist = async (
  waitlistId: string,
  classId: string
): Promise<void> => {
  try {
    // Delete waitlist entry
    const waitlistRef = doc(db, 'waitlist', waitlistId);
    await deleteDoc(waitlistRef);

    // Update class waitlistCount
    const classRef = doc(db, 'classes', classId);
    await updateDoc(classRef, {
      waitlistCount: increment(-1),
    });

    // TODO: Reorder remaining waitlist positions
  } catch (error) {
    console.error('Error leaving waitlist:', error);
    throw error;
  }
};

/**
 * Check in to a class
 */
export const checkInToClass = async (bookingId: string): Promise<void> => {
  try {
    const bookingRef = doc(db, 'bookings', bookingId);
    await updateDoc(bookingRef, {
      status: 'checked-in',
      checkedIn: true,
      checkInTime: Timestamp.fromDate(new Date()),
    });
  } catch (error) {
    console.error('Error checking in:', error);
    throw error;
  }
};

/**
 * Generate a short-lived QR code token for check-in
 * In production, this should be a Cloud Function that generates a JWT
 */
export const generateCheckInQr = async (bookingId: string): Promise<string> => {
  // TODO: Replace with Cloud Function call
  // For now, return a simple token format
  const timestamp = Date.now();
  const token = `${bookingId}:${timestamp}`;
  return btoa(token); // Base64 encode
};

/**
 * Verify check-in token and mark as checked in
 * In production, this should verify JWT signature and expiry
 */
export const verifyCheckIn = async (token: string): Promise<{ success: boolean; bookingId?: string }> => {
  try {
    // Decode token
    const decoded = atob(token);
    const [bookingId, timestamp] = decoded.split(':');
    const tokenAge = Date.now() - parseInt(timestamp);
    const FIVE_MINUTES = 5 * 60 * 1000;

    // Check if token is expired (5 min TTL)
    if (tokenAge > FIVE_MINUTES) {
      return { success: false };
    }

    // Verify booking exists and is valid for check-in
    const bookingRef = doc(db, 'bookings', bookingId);
    const bookingDoc = await getDoc(bookingRef);

    if (!bookingDoc.exists()) {
      return { success: false };
    }

    const booking = bookingDoc.data() as Booking;
    if (booking.status !== 'confirmed') {
      return { success: false };
    }

    // Mark as checked in
    await checkInToClass(bookingId);

    return { success: true, bookingId };
  } catch (error) {
    console.error('Error verifying check-in:', error);
    return { success: false };
  }
};
