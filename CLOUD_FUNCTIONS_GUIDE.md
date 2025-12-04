# Firebase Cloud Functions Guide for DL Fitness

This guide covers setting up Firebase Cloud Functions for the DL Fitness app, including Stripe integration, webhooks, and backend operations.

## Prerequisites

- Firebase project set up
- Stripe account with API keys
- Node.js 18+ installed
- Firebase CLI installed: `npm install -g firebase-tools`

## Setup

### 1. Initialize Cloud Functions

```bash
firebase init functions
```

Select:
- JavaScript or TypeScript (recommended: TypeScript)
- Install dependencies

### 2. Install Required Packages

```bash
cd functions
npm install stripe
npm install firebase-admin
npm install firebase-functions
```

### 3. Configure Environment Variables

```bash
firebase functions:config:set stripe.secret_key="sk_test_..." stripe.webhook_secret="whsec_..."
```

For local testing:
```bash
firebase functions:config:get > .runtimeconfig.json
```

## Cloud Functions Implementation

### functions/src/index.ts

```typescript
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';
import Stripe from 'stripe';

admin.initializeApp();

const stripe = new Stripe(functions.config().stripe.secret_key, {
  apiVersion: '2023-10-16',
});

const db = admin.firestore();

/**
 * Create Stripe Checkout Session
 * Called from mobile app when user initiates payment
 */
export const createCheckoutSession = functions.https.onCall(async (data, context) => {
  // Ensure user is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { priceId, planType, userId, email, phone, referralCode } = data;

  try {
    // Get or create Stripe customer
    let customer: Stripe.Customer;

    // Check if user already has a Stripe customer ID
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();

    if (userData?.stripeCustomerId) {
      customer = await stripe.customers.retrieve(userData.stripeCustomerId) as Stripe.Customer;
    } else {
      // Create new customer
      customer = await stripe.customers.create({
        email,
        phone,
        metadata: {
          firebaseUID: userId,
          planType,
        },
      });

      // Save customer ID to user document
      await db.collection('users').doc(userId).update({
        stripeCustomerId: customer.id,
      });
    }

    // Create ephemeral key
    const ephemeralKey = await stripe.ephemeralKeys.create(
      { customer: customer.id },
      { apiVersion: '2023-10-16' }
    );

    // Create payment intent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: 0, // Will be set by subscription price
      currency: 'eur',
      customer: customer.id,
      metadata: {
        userId,
        planType,
        referralCode: referralCode || '',
      },
      setup_future_usage: 'off_session', // For recurring payments
    });

    // Create subscription (will be activated after successful payment)
    const subscription = await stripe.subscriptions.create({
      customer: customer.id,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: {
        payment_method_types: ['card'],
        save_default_payment_method: 'on_subscription',
      },
      expand: ['latest_invoice.payment_intent'],
      metadata: {
        userId,
        planType,
        referralCode: referralCode || '',
      },
    });

    const invoice = subscription.latest_invoice as Stripe.Invoice;
    const subscriptionPaymentIntent = invoice.payment_intent as Stripe.PaymentIntent;

    return {
      customerId: customer.id,
      ephemeralKey: ephemeralKey.secret,
      paymentIntentClientSecret: subscriptionPaymentIntent.client_secret,
      subscriptionId: subscription.id,
    };
  } catch (error: any) {
    console.error('Create checkout session error:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

/**
 * Create Customer Portal Session
 * Allows users to manage their subscription
 */
export const createCustomerPortalSession = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'User must be authenticated');
  }

  const { customerId, returnUrl } = data;

  try {
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl || 'dlfitnessbookings://account/billing',
    });

    return { url: session.url };
  } catch (error: any) {
    console.error('Create portal session error:', error);
    throw new functions.https.HttpsError('internal', error.message);
  }
});

/**
 * Stripe Webhook Handler
 * Processes Stripe events (subscription updates, payments, etc.)
 */
export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = functions.config().stripe.webhook_secret;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
  } catch (err: any) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'customer.subscription.created':
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object as Stripe.Subscription);
        break;

      case 'customer.subscription.deleted':
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      case 'invoice.payment_succeeded':
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case 'invoice.payment_failed':
        await handleInvoicePaymentFailed(event.data.object as Stripe.Invoice);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    res.status(500).send('Webhook handler failed');
  }
});

/**
 * Handle successful checkout
 */
async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const planType = session.metadata?.planType;
  const referralCode = session.metadata?.referralCode;

  if (!userId || !planType) {
    console.error('Missing metadata in checkout session');
    return;
  }

  // Create user pass
  const plan = await db.collection('membershipPlans').doc(planType).get();
  const planData = plan.data();

  if (!planData) {
    console.error(`Plan ${planType} not found`);
    return;
  }

  const now = admin.firestore.Timestamp.now();
  const validUntil = admin.firestore.Timestamp.fromMillis(
    now.toMillis() + planData.cycleDays * 24 * 60 * 60 * 1000
  );

  const passData = {
    userId,
    type: planType,
    stripeSubscriptionId: session.subscription as string,
    stripeCustomerId: session.customer as string,
    status: 'active',
    creditsTotal: planData.sessions,
    creditsRemaining: planData.sessions,
    validFrom: now,
    validUntil,
    isPaused: false,
    createdAt: now,
    updatedAt: now,
  };

  const passRef = await db.collection('userPasses').add(passData);

  // Apply referral code if provided
  if (referralCode) {
    try {
      await applyReferralCode(referralCode, userId, passRef.id);
    } catch (error) {
      console.error('Failed to apply referral code:', error);
    }
  }

  console.log(`Created user pass ${passRef.id} for user ${userId}`);
}

/**
 * Handle subscription updates
 */
async function handleSubscriptionUpdate(subscription: Stripe.Subscription) {
  const userId = subscription.metadata?.userId;

  if (!userId) {
    console.error('Missing userId in subscription metadata');
    return;
  }

  // Find user pass by subscription ID
  const passesQuery = await db
    .collection('userPasses')
    .where('stripeSubscriptionId', '==', subscription.id)
    .limit(1)
    .get();

  if (passesQuery.empty) {
    console.error(`No pass found for subscription ${subscription.id}`);
    return;
  }

  const passDoc = passesQuery.docs[0];

  // Update pass status based on subscription status
  let status: string;
  switch (subscription.status) {
    case 'active':
      status = 'active';
      break;
    case 'canceled':
      status = 'cancelled';
      break;
    case 'past_due':
    case 'unpaid':
      status = 'paused';
      break;
    default:
      status = 'paused';
  }

  await passDoc.ref.update({
    status,
    updatedAt: admin.firestore.Timestamp.now(),
  });

  console.log(`Updated pass ${passDoc.id} status to ${status}`);
}

/**
 * Handle subscription deletion/cancellation
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const passesQuery = await db
    .collection('userPasses')
    .where('stripeSubscriptionId', '==', subscription.id)
    .limit(1)
    .get();

  if (passesQuery.empty) {
    return;
  }

  const passDoc = passesQuery.docs[0];

  await passDoc.ref.update({
    status: 'cancelled',
    updatedAt: admin.firestore.Timestamp.now(),
  });

  console.log(`Cancelled pass ${passDoc.id}`);
}

/**
 * Handle successful invoice payment (recurring billing)
 */
async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  if (!invoice.subscription) {
    return;
  }

  // Refresh credits for new billing cycle
  const passesQuery = await db
    .collection('userPasses')
    .where('stripeSubscriptionId', '==', invoice.subscription)
    .limit(1)
    .get();

  if (passesQuery.empty) {
    return;
  }

  const passDoc = passesQuery.docs[0];
  const passData = passDoc.data();
  const plan = await db.collection('membershipPlans').doc(passData.type).get();
  const planData = plan.data();

  if (!planData) {
    return;
  }

  const now = admin.firestore.Timestamp.now();
  const validUntil = admin.firestore.Timestamp.fromMillis(
    now.toMillis() + planData.cycleDays * 24 * 60 * 60 * 1000
  );

  await passDoc.ref.update({
    creditsRemaining: planData.sessions,
    validFrom: now,
    validUntil,
    updatedAt: now,
  });

  console.log(`Refreshed credits for pass ${passDoc.id}`);
}

/**
 * Handle failed invoice payment
 */
async function handleInvoicePaymentFailed(invoice: Stripe.Invoice) {
  if (!invoice.subscription) {
    return;
  }

  const passesQuery = await db
    .collection('userPasses')
    .where('stripeSubscriptionId', '==', invoice.subscription)
    .limit(1)
    .get();

  if (passesQuery.empty) {
    return;
  }

  const passDoc = passesQuery.docs[0];

  // Pause the pass until payment is resolved
  await passDoc.ref.update({
    status: 'paused',
    updatedAt: admin.firestore.Timestamp.now(),
  });

  console.log(`Paused pass ${passDoc.id} due to failed payment`);
}

/**
 * Apply referral code helper
 */
async function applyReferralCode(code: string, newUserId: string, newUserPassId: string) {
  await db.runTransaction(async (transaction) => {
    const codeRef = db.collection('referralCodes').doc(code.toUpperCase());
    const codeDoc = await transaction.get(codeRef);

    if (!codeDoc.exists) {
      throw new Error('Referral code not found');
    }

    const codeData = codeDoc.data()!;
    const referrerUserId = codeData.ownerId;

    // Award credits to new user
    const newUserPassRef = db.collection('userPasses').doc(newUserPassId);
    const newUserPassDoc = await transaction.get(newUserPassRef);
    const newUserPassData = newUserPassDoc.data()!;

    transaction.update(newUserPassRef, {
      creditsRemaining: newUserPassData.creditsRemaining + 1,
      creditsTotal: newUserPassData.creditsTotal + 1,
    });

    // Award credits to referrer
    const referrerPassesQuery = await db
      .collection('userPasses')
      .where('userId', '==', referrerUserId)
      .where('status', '==', 'active')
      .limit(1)
      .get();

    if (!referrerPassesQuery.empty) {
      const referrerPassDoc = referrerPassesQuery.docs[0];
      const referrerPassData = referrerPassDoc.data();

      transaction.update(referrerPassDoc.ref, {
        creditsRemaining: referrerPassData.creditsRemaining + 1,
        creditsTotal: referrerPassData.creditsTotal + 1,
      });
    }

    // Update referral code usage
    transaction.update(codeRef, {
      timesUsed: admin.firestore.FieldValue.increment(1),
      lastUsedAt: admin.firestore.Timestamp.now(),
    });

    // Record transaction
    const transactionRef = db.collection('referralTransactions').doc();
    transaction.set(transactionRef, {
      code: code.toUpperCase(),
      referrerUserId,
      newUserId,
      creditsAwarded: 1,
      createdAt: admin.firestore.Timestamp.now(),
    });
  });
}
```

## Deployment

### 1. Deploy Functions

```bash
firebase deploy --only functions
```

### 2. Configure Stripe Webhook

1. Go to Stripe Dashboard → Developers → Webhooks
2. Add endpoint: `https://YOUR_REGION-YOUR_PROJECT.cloudfunctions.net/stripeWebhook`
3. Select events:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
4. Copy webhook signing secret
5. Set in Firebase config:
   ```bash
   firebase functions:config:set stripe.webhook_secret="whsec_..."
   firebase deploy --only functions
   ```

## Testing Locally

### 1. Start Emulator

```bash
firebase emulators:start
```

### 2. Use Stripe CLI for Webhooks

```bash
stripe listen --forward-to localhost:5001/YOUR_PROJECT/us-central1/stripeWebhook
```

### 3. Trigger Test Events

```bash
stripe trigger checkout.session.completed
```

## Security Rules

Ensure Firestore security rules prevent direct client writes to sensitive collections:

```javascript
match /userPasses/{passId} {
  // Only allow reads by owner
  allow read: if request.auth != null && resource.data.userId == request.auth.uid;
  // No direct writes - only via Cloud Functions
  allow write: if false;
}

match /referralCodes/{code} {
  // Allow reads for validation
  allow read: if request.auth != null;
  // No direct writes
  allow write: if false;
}
```

## Monitoring

- View function logs: `firebase functions:log`
- Monitor in Firebase Console: Functions → Dashboard
- Set up alerts for errors in Cloud Console

## Cost Optimization

- Use minimum instances: 0 for development
- Set max instances to prevent runaway costs
- Monitor invocations in Firebase Console

## Next Steps

1. Add email notifications (SendGrid/Mailgun)
2. Implement subscription pause/resume
3. Add promo code support
4. Set up scheduled functions for cycle management
