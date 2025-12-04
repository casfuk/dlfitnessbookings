import { httpsCallable } from 'firebase/functions';
import { functions } from '@/config/firebase';
import { MembershipType } from '@/types';

/**
 * Create a Stripe Checkout Session for subscription payment
 * This calls a Cloud Function that creates the session server-side
 */
export const createCheckoutSession = async (params: {
  priceId: string;
  planType: MembershipType;
  userId: string;
  email: string;
  phone: string;
  referralCode?: string;
}) => {
  try {
    const createSession = httpsCallable(functions, 'createCheckoutSession');
    const result = await createSession(params);

    return result.data as {
      customerId: string;
      ephemeralKey: string;
      paymentIntentClientSecret: string;
    };
  } catch (error) {
    console.error('Create checkout session error:', error);
    throw error;
  }
};

/**
 * Create a Stripe Customer Portal session
 * This allows users to manage their subscription (update payment, cancel, etc.)
 */
export const createCustomerPortalSession = async (params: {
  customerId: string;
  returnUrl?: string;
}) => {
  try {
    const createPortal = httpsCallable(functions, 'createCustomerPortalSession');
    const result = await createPortal({
      customerId: params.customerId,
      returnUrl: params.returnUrl || 'dlfitnessbookings://account/billing',
    });

    return result.data as {
      url: string;
    };
  } catch (error) {
    console.error('Create customer portal session error:', error);
    throw error;
  }
};

/**
 * Cancel a subscription
 * Note: In production, it's better to let users manage this via Customer Portal
 * This is here as a backup or for admin operations
 */
export const cancelSubscription = async (subscriptionId: string) => {
  try {
    const cancelSub = httpsCallable(functions, 'cancelSubscription');
    const result = await cancelSub({ subscriptionId });

    return result.data;
  } catch (error) {
    console.error('Cancel subscription error:', error);
    throw error;
  }
};

/**
 * Pause a subscription (Stripe subscription schedule)
 */
export const pauseSubscription = async (subscriptionId: string) => {
  try {
    const pauseSub = httpsCallable(functions, 'pauseSubscription');
    const result = await pauseSub({ subscriptionId });

    return result.data;
  } catch (error) {
    console.error('Pause subscription error:', error);
    throw error;
  }
};

/**
 * Resume a paused subscription
 */
export const resumeSubscription = async (subscriptionId: string) => {
  try {
    const resumeSub = httpsCallable(functions, 'resumeSubscription');
    const result = await resumeSub({ subscriptionId });

    return result.data;
  } catch (error) {
    console.error('Resume subscription error:', error);
    throw error;
  }
};

/**
 * Get subscription details from Stripe
 */
export const getSubscriptionDetails = async (subscriptionId: string) => {
  try {
    const getDetails = httpsCallable(functions, 'getSubscriptionDetails');
    const result = await getDetails({ subscriptionId });

    return result.data;
  } catch (error) {
    console.error('Get subscription details error:', error);
    throw error;
  }
};
