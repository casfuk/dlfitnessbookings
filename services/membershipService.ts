import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { MembershipType, UserPass } from '@/types';
import { addDays } from 'date-fns';

/**
 * Get all available membership plans from Firestore
 */
export const getMembershipPlans = async () => {
  try {
    const plansSnapshot = await getDocs(collection(db, 'membershipPlans'));
    return plansSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
  } catch (error) {
    console.error('Get membership plans error:', error);
    throw error;
  }
};

/**
 * Get a specific membership plan by type
 */
export const getMembershipPlan = async (type: MembershipType) => {
  try {
    const planDoc = await getDoc(doc(db, 'membershipPlans', type));
    if (!planDoc.exists()) {
      throw new Error(`Plan ${type} not found`);
    }
    return { id: planDoc.id, ...planDoc.data() };
  } catch (error) {
    console.error('Get membership plan error:', error);
    throw error;
  }
};

/**
 * Create a new user pass after successful payment
 */
export const createUserPass = async (params: {
  userId: string;
  planType: MembershipType;
  stripeSubscriptionId: string;
  stripeCustomerId: string;
}) => {
  try {
    const plan = await getMembershipPlan(params.planType);
    const now = new Date();
    const validUntil = addDays(now, plan.cycleDays || 28);

    const passData: Partial<UserPass> = {
      userId: params.userId,
      type: params.planType,
      stripeSubscriptionId: params.stripeSubscriptionId,
      stripeCustomerId: params.stripeCustomerId,
      status: 'active',
      creditsTotal: plan.sessions,
      creditsRemaining: plan.sessions,
      validFrom: Timestamp.fromDate(now) as any,
      validUntil: Timestamp.fromDate(validUntil) as any,
      isPaused: false,
      createdAt: Timestamp.fromDate(now) as any,
      updatedAt: Timestamp.fromDate(now) as any,
    };

    const passRef = doc(collection(db, 'userPasses'));
    await setDoc(passRef, passData);

    return { id: passRef.id, ...passData };
  } catch (error) {
    console.error('Create user pass error:', error);
    throw error;
  }
};

/**
 * Get user's active pass
 */
export const getUserActivePass = async (userId: string): Promise<UserPass | null> => {
  try {
    const passesQuery = query(
      collection(db, 'userPasses'),
      where('userId', '==', userId),
      where('status', '==', 'active')
    );

    const snapshot = await getDocs(passesQuery);

    if (snapshot.empty) {
      return null;
    }

    // Return the first active pass (should only be one)
    const passDoc = snapshot.docs[0];
    const data = passDoc.data();

    return {
      id: passDoc.id,
      ...data,
      validFrom: data.validFrom.toDate(),
      validUntil: data.validUntil.toDate(),
    } as UserPass;
  } catch (error) {
    console.error('Get user active pass error:', error);
    throw error;
  }
};

/**
 * Check if user has an active pass with available credits
 */
export const hasActivePass = async (userId: string): Promise<boolean> => {
  try {
    const pass = await getUserActivePass(userId);

    if (!pass) {
      return false;
    }

    // Check if pass is active and has credits
    const now = new Date();
    const isValid = pass.status === 'active'
      && pass.creditsRemaining > 0
      && now >= pass.validFrom
      && now <= pass.validUntil
      && !pass.isPaused;

    return isValid;
  } catch (error) {
    console.error('Check active pass error:', error);
    return false;
  }
};

/**
 * Deduct credits from user pass (called when booking a class)
 */
export const deductCredits = async (params: {
  passId: string;
  creditsToDeduct: number;
}): Promise<void> => {
  try {
    const passRef = doc(db, 'userPasses', params.passId);
    const passDoc = await getDoc(passRef);

    if (!passDoc.exists()) {
      throw new Error('Pass not found');
    }

    const passData = passDoc.data();
    const newCredits = passData.creditsRemaining - params.creditsToDeduct;

    if (newCredits < 0) {
      throw new Error('Insufficient credits');
    }

    await updateDoc(passRef, {
      creditsRemaining: newCredits,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Deduct credits error:', error);
    throw error;
  }
};

/**
 * Refund credits to user pass (called when cancelling a booking)
 */
export const refundCredits = async (params: {
  passId: string;
  creditsToRefund: number;
}): Promise<void> => {
  try {
    const passRef = doc(db, 'userPasses', params.passId);
    const passDoc = await getDoc(passRef);

    if (!passDoc.exists()) {
      throw new Error('Pass not found');
    }

    const passData = passDoc.data();
    const newCredits = Math.min(
      passData.creditsRemaining + params.creditsToRefund,
      passData.creditsTotal
    );

    await updateDoc(passRef, {
      creditsRemaining: newCredits,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Refund credits error:', error);
    throw error;
  }
};

/**
 * Refresh user pass credits (called at start of new billing cycle)
 */
export const refreshCredits = async (passId: string): Promise<void> => {
  try {
    const passRef = doc(db, 'userPasses', passId);
    const passDoc = await getDoc(passRef);

    if (!passDoc.exists()) {
      throw new Error('Pass not found');
    }

    const passData = passDoc.data();
    const plan = await getMembershipPlan(passData.type);

    // Calculate new cycle dates
    const now = new Date();
    const validUntil = addDays(now, plan.cycleDays || 28);

    await updateDoc(passRef, {
      creditsRemaining: plan.sessions,
      validFrom: Timestamp.fromDate(now),
      validUntil: Timestamp.fromDate(validUntil),
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Refresh credits error:', error);
    throw error;
  }
};

/**
 * Update pass status (for subscription changes)
 */
export const updatePassStatus = async (params: {
  passId: string;
  status: 'active' | 'paused' | 'cancelled' | 'expired';
}): Promise<void> => {
  try {
    const passRef = doc(db, 'userPasses', params.passId);

    await updateDoc(passRef, {
      status: params.status,
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Update pass status error:', error);
    throw error;
  }
};

/**
 * Pause user pass
 */
export const pausePass = async (passId: string): Promise<void> => {
  try {
    const passRef = doc(db, 'userPasses', passId);

    await updateDoc(passRef, {
      isPaused: true,
      status: 'paused',
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Pause pass error:', error);
    throw error;
  }
};

/**
 * Resume user pass
 */
export const resumePass = async (passId: string): Promise<void> => {
  try {
    const passRef = doc(db, 'userPasses', passId);

    await updateDoc(passRef, {
      isPaused: false,
      status: 'active',
      updatedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Resume pass error:', error);
    throw error;
  }
};

/**
 * Get user pass by Stripe subscription ID
 */
export const getPassBySubscriptionId = async (subscriptionId: string): Promise<UserPass | null> => {
  try {
    const passesQuery = query(
      collection(db, 'userPasses'),
      where('stripeSubscriptionId', '==', subscriptionId)
    );

    const snapshot = await getDocs(passesQuery);

    if (snapshot.empty) {
      return null;
    }

    const passDoc = snapshot.docs[0];
    const data = passDoc.data();

    return {
      id: passDoc.id,
      ...data,
      validFrom: data.validFrom.toDate(),
      validUntil: data.validUntil.toDate(),
    } as UserPass;
  } catch (error) {
    console.error('Get pass by subscription ID error:', error);
    throw error;
  }
};
