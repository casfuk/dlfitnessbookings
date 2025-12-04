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
  runTransaction,
} from 'firebase/firestore';
import { db } from '@/config/firebase';
import { ReferralCode } from '@/types';

/**
 * Generate a unique referral code for a user
 */
export const generateReferralCode = async (userId: string): Promise<string> => {
  try {
    let code = '';
    let isUnique = false;
    let attempts = 0;
    const maxAttempts = 10;

    while (!isUnique && attempts < maxAttempts) {
      // Generate 6-character alphanumeric code
      code = `DL${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      // Check if code already exists
      const codeDoc = await getDoc(doc(db, 'referralCodes', code));
      if (!codeDoc.exists()) {
        isUnique = true;
      }

      attempts++;
    }

    if (!isUnique) {
      throw new Error('Failed to generate unique referral code');
    }

    // Create referral code document
    const referralData: ReferralCode = {
      code,
      ownerId: userId,
      timesUsed: 0,
      createdAt: Timestamp.now() as any,
    };

    await setDoc(doc(db, 'referralCodes', code), referralData);

    return code;
  } catch (error) {
    console.error('Generate referral code error:', error);
    throw error;
  }
};

/**
 * Get referral code for a user (or generate if doesn't exist)
 */
export const getUserReferralCode = async (userId: string): Promise<string> => {
  try {
    // Check if user already has a referral code
    const codesQuery = query(
      collection(db, 'referralCodes'),
      where('ownerId', '==', userId)
    );

    const snapshot = await getDocs(codesQuery);

    if (!snapshot.empty) {
      // User already has a code
      return snapshot.docs[0].id;
    }

    // Generate new code
    return await generateReferralCode(userId);
  } catch (error) {
    console.error('Get user referral code error:', error);
    throw error;
  }
};

/**
 * Validate a referral code
 */
export const validateReferralCode = async (code: string): Promise<boolean> => {
  try {
    const codeDoc = await getDoc(doc(db, 'referralCodes', code.toUpperCase()));
    return codeDoc.exists();
  } catch (error) {
    console.error('Validate referral code error:', error);
    return false;
  }
};

/**
 * Get referral code details
 */
export const getReferralCode = async (code: string): Promise<ReferralCode | null> => {
  try {
    const codeDoc = await getDoc(doc(db, 'referralCodes', code.toUpperCase()));

    if (!codeDoc.exists()) {
      return null;
    }

    return {
      code: codeDoc.id,
      ...codeDoc.data(),
    } as ReferralCode;
  } catch (error) {
    console.error('Get referral code error:', error);
    throw error;
  }
};

/**
 * Apply referral code (award credits to both users)
 * This should be called after successful payment/subscription creation
 */
export const applyReferralCode = async (params: {
  code: string;
  newUserId: string;
  newUserPassId: string;
}): Promise<void> => {
  try {
    const { code, newUserId, newUserPassId } = params;

    await runTransaction(db, async (transaction) => {
      // Get referral code
      const codeRef = doc(db, 'referralCodes', code.toUpperCase());
      const codeDoc = await transaction.get(codeRef);

      if (!codeDoc.exists()) {
        throw new Error('Referral code not found');
      }

      const codeData = codeDoc.data();
      const referrerUserId = codeData.ownerId;

      // Check that new user is not the code owner
      if (referrerUserId === newUserId) {
        throw new Error('Cannot use your own referral code');
      }

      // Get referrer's active pass
      const referrerPassesQuery = query(
        collection(db, 'userPasses'),
        where('userId', '==', referrerUserId),
        where('status', '==', 'active')
      );
      const referrerPassesSnapshot = await getDocs(referrerPassesQuery);

      // Get new user's pass
      const newUserPassRef = doc(db, 'userPasses', newUserPassId);
      const newUserPassDoc = await transaction.get(newUserPassRef);

      if (!newUserPassDoc.exists()) {
        throw new Error('New user pass not found');
      }

      // Award 1 credit to new user
      const newUserPassData = newUserPassDoc.data();
      transaction.update(newUserPassRef, {
        creditsRemaining: newUserPassData.creditsRemaining + 1,
        creditsTotal: newUserPassData.creditsTotal + 1,
        updatedAt: Timestamp.now(),
      });

      // Award 1 credit to referrer (if they have an active pass)
      if (!referrerPassesSnapshot.empty) {
        const referrerPassDoc = referrerPassesSnapshot.docs[0];
        const referrerPassData = referrerPassDoc.data();
        const referrerPassRef = doc(db, 'userPasses', referrerPassDoc.id);

        transaction.update(referrerPassRef, {
          creditsRemaining: referrerPassData.creditsRemaining + 1,
          creditsTotal: referrerPassData.creditsTotal + 1,
          updatedAt: Timestamp.now(),
        });
      }

      // Increment times used
      transaction.update(codeRef, {
        timesUsed: codeData.timesUsed + 1,
        lastUsedAt: Timestamp.now(),
      });

      // Record referral transaction
      const referralTransactionRef = doc(collection(db, 'referralTransactions'));
      transaction.set(referralTransactionRef, {
        code: code.toUpperCase(),
        referrerUserId,
        newUserId,
        creditsAwarded: 1,
        createdAt: Timestamp.now(),
      });
    });
  } catch (error) {
    console.error('Apply referral code error:', error);
    throw error;
  }
};

/**
 * Get referral statistics for a user
 */
export const getReferralStats = async (userId: string) => {
  try {
    // Get user's referral code
    const codesQuery = query(
      collection(db, 'referralCodes'),
      where('ownerId', '==', userId)
    );
    const codesSnapshot = await getDocs(codesQuery);

    if (codesSnapshot.empty) {
      return {
        code: null,
        totalReferrals: 0,
        totalCreditsEarned: 0,
      };
    }

    const codeDoc = codesSnapshot.docs[0];
    const codeData = codeDoc.data();

    // Get referral transactions
    const transactionsQuery = query(
      collection(db, 'referralTransactions'),
      where('referrerUserId', '==', userId)
    );
    const transactionsSnapshot = await getDocs(transactionsQuery);

    const totalCreditsEarned = transactionsSnapshot.docs.reduce(
      (sum, doc) => sum + (doc.data().creditsAwarded || 0),
      0
    );

    return {
      code: codeDoc.id,
      totalReferrals: codeData.timesUsed || 0,
      totalCreditsEarned,
    };
  } catch (error) {
    console.error('Get referral stats error:', error);
    throw error;
  }
};
