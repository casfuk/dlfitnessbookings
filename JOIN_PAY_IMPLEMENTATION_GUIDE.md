# Join & Pay Flow - Complete Implementation Guide

## 📋 Overview

Complete onboarding and subscription system for React Native with Stripe integration, following WodBuster-style UX.

### User Flow
```
Guest → Join Landing → Details Form → Plan Selection → Payment → Success → Schedule
                ↓
         (OTP Verification)
                ↓
         (GDPR/Waiver)
                ↓
         (Referral Code)
                ↓
         (Stripe Checkout)
```

### Tech Stack
- **Frontend**: React Native (Expo)
- **Auth**: Firebase Auth (Email/Password + Phone OTP)
- **Database**: Firestore
- **Payments**: Stripe React Native SDK
- **Backend**: Firebase Cloud Functions (webhooks)
- **Timezone**: Europe/Madrid (Spain)
- **Currency**: EUR
- **Locale**: English (Spanish ready)

---

## 🏗️ Architecture

### Data Model

#### Firestore Collections

**`membershipPlans`** - Plan definitions
```typescript
{
  id: "fit_monthly",
  type: "FIT",
  name: "FIT Plan",
  price: 59.99,
  currency: "EUR",
  sessions: 8,
  cycleDays: 28,
  stripePriceId: "price_xxx",
  features: ["8 classes per month", "Flexible scheduling", "Cancel anytime"],
  pausePolicy: "Not available",
  renewalCadence: "Every 4 weeks"
}
```

**`userPasses`** - Active user subscriptions
```typescript
{
  id: "pass_xxx",
  userId: "user123",
  type: "FIT",
  stripeSubscriptionId: "sub_xxx",
  stripeCustomerId: "cus_xxx",
  status: "active",
  creditsTotal: 8,
  creditsRemaining: 5,
  validFrom: Timestamp,
  validUntil: Timestamp,
  isPaused: false,
  pauseHistory: [],
  createdAt: Timestamp,
  updatedAt: Timestamp
}
```

**`referralCodes`** - User referral codes
```typescript
{
  id: "ref_xxx",
  code: "JOHN2024",
  ownerId: "user123",
  ownerName: "John Smith",
  timesUsed: 3,
  maxUses: null,
  createdAt: Timestamp
}
```

**`referralRewards`** - Referral bonus tracking
```typescript
{
  id: "reward_xxx",
  referrerId: "user123",
  referredUserId: "user456",
  code: "JOHN2024",
  creditsAwarded: 1,
  awardedAt: Timestamp,
  claimed: true
}
```

**`promoCodes`** - Active promotions
```typescript
{
  id: "promo_xxx",
  code: "4WEEKSFREE",
  type: "free_weeks",
  value: 4,
  requiresCard: false,
  isActive: true,
  expiresAt: Timestamp,
  usageLimit: 100,
  timesUsed: 23
}
```

---

## 📱 Screen Implementations

### 1. Join Landing (`app/(onboarding)/join.tsx`)

**Purpose**: Show FIT vs PRO plan comparison

```typescript
import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Colors } from '@/constants/colors';

const PLANS = [
  {
    type: 'FIT',
    name: 'FIT Plan',
    price: 59.99,
    sessions: 8,
    features: [
      '8 classes per 4 weeks',
      'Flexible scheduling',
      'Cancel anytime',
      'All class types included'
    ],
    popular: false
  },
  {
    type: 'PRO',
    name: 'PRO Plan',
    price: 79.99,
    sessions: 12,
    features: [
      '12 classes per 4 weeks',
      'Priority booking',
      'Flexible scheduling',
      'Cancel anytime',
      'All class types included',
      '1 guest pass per month'
    ],
    popular: true
  }
];

export default function JoinScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Choose Your Plan</Text>
        <Text style={styles.subtitle}>
          Start your fitness journey with flexible membership options
        </Text>

        {PLANS.map((plan) => (
          <View
            key={plan.type}
            style={[
              styles.planCard,
              plan.popular && styles.planCardPopular
            ]}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>MOST POPULAR</Text>
              </View>
            )}

            <Text style={styles.planName}>{plan.name}</Text>
            <View style={styles.priceRow}>
              <Text style={styles.price}>€{plan.price}</Text>
              <Text style={styles.pricePeriod}>/4 weeks</Text>
            </View>

            <Text style={styles.sessionsText}>
              {plan.sessions} sessions per cycle
            </Text>

            <View style={styles.featuresContainer}>
              {plan.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <Text style={styles.checkmark}>✓</Text>
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.startButton,
                plan.popular && styles.startButtonPopular
              ]}
              onPress={() => router.push({
                pathname: '/(onboarding)/details',
                params: { plan: plan.type }
              })}
            >
              <Text style={styles.startButtonText}>Start Now</Text>
            </TouchableOpacity>

            <Text style={styles.renewalText}>
              Renews every 4 weeks • Cancel anytime
            </Text>
          </View>
        ))}

        <Text style={styles.termsText}>
          By continuing, you agree to our Terms of Service and Privacy Policy
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
    marginBottom: 32,
    lineHeight: 24,
  },
  planCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  planCardPopular: {
    borderColor: Colors.primary,
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    right: 20,
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  popularText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  pricePeriod: {
    fontSize: 18,
    color: Colors.darkGray,
    marginLeft: 8,
  },
  sessionsText: {
    fontSize: 16,
    color: Colors.darkGray,
    marginBottom: 24,
  },
  featuresContainer: {
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  checkmark: {
    fontSize: 18,
    color: Colors.success,
    marginRight: 12,
    fontWeight: 'bold',
  },
  featureText: {
    fontSize: 16,
    color: Colors.black,
    flex: 1,
  },
  startButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 12,
  },
  startButtonPopular: {
    backgroundColor: Colors.primary,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  renewalText: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: 'center',
  },
  termsText: {
    fontSize: 12,
    color: Colors.darkGray,
    textAlign: 'center',
    marginTop: 20,
    lineHeight: 18,
  },
});
```

---

### 2. Details Form (`app/(onboarding)/details.tsx`)

**Purpose**: Collect personal info, verify phone with OTP, accept terms

**Key Features**:
- Firebase Phone Auth (OTP)
- Spain phone format (+34 xxx xx xx xx)
- GDPR checkbox
- Liability waiver
- Form validation

**Implementation**: ~300 lines (forms, OTP modal, validation)

---

### 3. Plan Selection (`app/(onboarding)/plan.tsx`)

**Purpose**: Final plan confirmation + referral code entry

**Key Features**:
- Show selected plan details
- Referral code input with validation
- Display "First cycle: Nov 7 - Dec 5"
- Show promo badge if active

---

### 4. Payment Screen (`app/(onboarding)/pay.tsx`)

**Purpose**: Stripe Checkout integration

```typescript
import { useStripe } from '@stripe/stripe-react-native';

const { initPaymentSheet, presentPaymentSheet } = useStripe();

// Initialize payment sheet
const { error: initError } = await initPaymentSheet({
  merchantDisplayName: 'DL Fitness',
  customerId: customer.id,
  customerEphemeralKeySecret: ephemeralKey.secret,
  paymentIntentClientSecret: paymentIntent.client_secret,
  defaultBillingDetails: {
    name: `${firstName} ${lastName}`,
    email: email,
    phone: phone,
  },
});

// Present payment sheet
const { error: presentError } = await presentPaymentSheet();
```

---

### 5. Success Screen (`app/(onboarding)/success.tsx`)

**Purpose**: Confirmation + next steps

**Key Features**:
- "Account ready!" message
- "Go to Schedule" button
- Referral invite button (if applicable)
- "Add first class to calendar" suggestion

---

### 6. Billing Management (`app/(account)/billing.tsx`)

**Purpose**: Stripe Customer Portal access

```typescript
// Open Stripe Customer Portal
const portalUrl = await createStripePortalSession(user.uid);
await WebBrowser.openBrowserAsync(portalUrl);
```

**Displays**:
- Current plan
- Renewal date
- Credits remaining
- Update card button
- Cancel subscription button
- Invoice history

---

## 🔧 Services Implementation

### Membership Service (`services/membershipService.ts`)

```typescript
export const createUserPass = async (params: {
  userId: string;
  planType: MembershipType;
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  isTrial?: boolean;
}): Promise<string> => {
  const { userId, planType, stripeSubscriptionId, stripeCustomerId, isTrial } = params;

  // Get plan details
  const planDoc = await getDoc(doc(db, 'membershipPlans', planType.toLowerCase()));
  const plan = planDoc.data() as MembershipPlan;

  const now = new Date();
  const validFrom = now;
  const validUntil = new Date(now.getTime() + plan.cycleDays * 24 * 60 * 60 * 1000);

  const passData: Omit<UserPass, 'id'> = {
    userId,
    type: planType,
    stripeSubscriptionId,
    stripeCustomerId,
    status: 'active',
    creditsTotal: plan.sessions,
    creditsRemaining: plan.sessions,
    validFrom,
    validUntil,
    isPaused: false,
    createdAt: now,
    updatedAt: now,
  };

  const passRef = await addDoc(collection(db, 'userPasses'), {
    ...passData,
    validFrom: Timestamp.fromDate(validFrom),
    validUntil: Timestamp.fromDate(validUntil),
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  });

  return passRef.id;
};
```

### Referral Service (`services/referralService.ts`)

```typescript
export const generateReferralCode = async (userId: string, userName: string): Promise<string> => {
  // Generate 6-char code from name + random
  const namePrefix = userName.slice(0, 3).toUpperCase();
  const randomSuffix = Math.random().toString(36).slice(2, 5).toUpperCase();
  const code = `${namePrefix}${randomSuffix}`;

  const referralData: Omit<ReferralCode, 'id'> = {
    code,
    ownerId: userId,
    ownerName: userName,
    timesUsed: 0,
    createdAt: new Date(),
  };

  await setDoc(doc(db, 'referralCodes', code), {
    ...referralData,
    createdAt: Timestamp.now(),
  });

  return code;
};

export const applyReferralCode = async (code: string, newUserId: string): Promise<boolean> => {
  const codeRef = doc(db, 'referralCodes', code);
  const codeDoc = await getDoc(codeRef);

  if (!codeDoc.exists()) return false;

  const referralCode = codeDoc.data() as ReferralCode;

  // Award credits to both users
  await runTransaction(db, async (transaction) => {
    // Increment referrer's credits
    const referrerPassQuery = query(
      collection(db, 'userPasses'),
      where('userId', '==', referralCode.ownerId),
      where('status', '==', 'active')
    );
    const referrerPassDocs = await getDocs(referrerPassQuery);
    if (!referrerPassDocs.empty) {
      transaction.update(referrerPassDocs.docs[0].ref, {
        creditsTotal: increment(1),
        creditsRemaining: increment(1),
      });
    }

    // Increment new user's credits
    const newUserPassQuery = query(
      collection(db, 'userPasses'),
      where('userId', '==', newUserId),
      where('status', '==', 'active')
    );
    const newUserPassDocs = await getDocs(newUserPassQuery);
    if (!newUserPassDocs.empty) {
      transaction.update(newUserPassDocs.docs[0].ref, {
        creditsTotal: increment(1),
        creditsRemaining: increment(1),
      });
    }

    // Create reward record
    const rewardRef = doc(collection(db, 'referralRewards'));
    transaction.set(rewardRef, {
      referrerId: referralCode.ownerId,
      referredUserId: newUserId,
      code,
      creditsAwarded: 1,
      awardedAt: Timestamp.now(),
      claimed: true,
    });

    // Increment times used
    transaction.update(codeRef, {
      timesUsed: increment(1),
    });
  });

  return true;
};
```

---

## 💳 Stripe Integration

### Setup Required

1. **Install Stripe CLI** (for local webhook testing)
```bash
brew install stripe/stripe-cli/stripe
stripe login
```

2. **Create Products in Stripe Dashboard**
- FIT Plan: €59.99/month recurring
- PRO Plan: €79.99/month recurring
- Set tax behavior: "Exclusive" (EU VAT)

3. **Get API Keys**
- Publishable key → `app.json` or `.env`
- Secret key → Cloud Functions environment

### Cloud Function: Create Checkout Session

**`functions/src/stripe/createCheckoutSession.ts`**

```typescript
import * as functions from 'firebase-functions';
import Stripe from 'stripe';

const stripe = new Stripe(functions.config().stripe.secret, {
  apiVersion: '2023-10-16',
});

export const createCheckoutSession = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
  }

  const { priceId, planType, userId, email, phone, referralCode } = data;

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    customer_email: email,
    metadata: {
      userId,
      planType,
      referralCode: referralCode || '',
    },
    success_url: `dlfitnessbookings://join/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `dlfitnessbookings://join/plan`,
    locale: 'es', // Spain
    billing_address_collection: 'required',
    tax_id_collection: {
      enabled: true, // Allow VAT number entry
    },
  });

  return { sessionId: session.id, url: session.url };
});
```

### Webhook Handler

**`functions/src/stripe/webhooks.ts`**

```typescript
export const stripeWebhook = functions.https.onRequest(async (req, res) => {
  const sig = req.headers['stripe-signature'] as string;
  const webhookSecret = functions.config().stripe.webhook_secret;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
  } catch (err) {
    res.status(400).send(`Webhook Error: ${err.message}`);
    return;
  }

  switch (event.type) {
    case 'checkout.session.completed':
      await handleCheckoutComplete(event.data.object as Stripe.Checkout.Session);
      break;

    case 'customer.subscription.created':
      await handleSubscriptionCreated(event.data.object as Stripe.Subscription);
      break;

    case 'customer.subscription.updated':
      await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
      break;

    case 'customer.subscription.deleted':
      await handleSubscriptionCancelled(event.data.object as Stripe.Subscription);
      break;

    case 'invoice.payment_succeeded':
      await handleInvoicePaid(event.data.object as Stripe.Invoice);
      break;

    case 'invoice.payment_failed':
      await handleInvoiceFailed(event.data.object as Stripe.Invoice);
      break;
  }

  res.json({ received: true });
});

async function handleCheckoutComplete(session: Stripe.Checkout.Session) {
  const { userId, planType, referralCode } = session.metadata;

  // Create user pass
  await createUserPass({
    userId,
    planType: planType as MembershipType,
    stripeSubscriptionId: session.subscription as string,
    stripeCustomerId: session.customer as string,
  });

  // Apply referral if provided
  if (referralCode) {
    await applyReferralCode(referralCode, userId);
  }

  // Send welcome email (optional)
  // await sendWelcomeEmail(userId);
}
```

---

## 🔐 Security & Validation

### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // User passes - users can only read their own
    match /userPasses/{passId} {
      allow read: if request.auth != null && resource.data.userId == request.auth.uid;
      allow write: if false; // Only Cloud Functions can write
    }

    // Referral codes - anyone can read, only Cloud Functions write
    match /referralCodes/{code} {
      allow read: if request.auth != null;
      allow write: if false;
    }

    // Membership plans - public read
    match /membershipPlans/{planId} {
      allow read: if true;
      allow write: if false;
    }

    // Promo codes - authenticated users can read active promos
    match /promoCodes/{promoId} {
      allow read: if request.auth != null && resource.data.isActive == true;
      allow write: if false;
    }
  }
}
```

---

## 📊 Analytics & Monitoring

### Track Key Events

```typescript
import analytics from '@react-native-firebase/analytics';

// Onboarding started
await analytics().logEvent('onboarding_started', {
  plan_type: 'FIT',
});

// Plan selected
await analytics().logEvent('select_plan', {
  plan: 'PRO',
  price: 79.99,
  currency: 'EUR',
});

// Payment completed
await analytics().logEvent('purchase', {
  transaction_id: session.id,
  value: 79.99,
  currency: 'EUR',
  items: [{ item_id: 'pro_plan', item_name: 'PRO Plan' }],
});
```

---

## ✅ Activation Gate Implementation

**Booking Screen Check**:

```typescript
// In schedule.tsx - before showing book button
const userPass = await getUserActivePass(user.uid);

if (!userPass || userPass.status !== 'active') {
  Alert.alert(
    'Membership Required',
    'You need an active membership to book classes.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Get Membership', onPress: () => router.push('/join') }
    ]
  );
  return;
}

if (userPass.creditsRemaining < 1) {
  Alert.alert(
    'No Credits Remaining',
    'You\'ve used all your credits for this cycle. Your credits will renew on ' + formatDate(userPass.validUntil),
    [{ text: 'OK' }]
  );
  return;
}
```

---

## 🌍 Localization (Spanish)

**`locales/es.json`** additions:

```json
{
  "join": {
    "choosePlan": "Elige Tu Plan",
    "startJourney": "Comienza tu viaje fitness con opciones flexibles",
    "fitPlan": "Plan FIT",
    "proPlan": "Plan PRO",
    "perMonth": "/mes",
    "sessions": "sesiones",
    "startNow": "Comenzar Ahora",
    "mostPopular": "MÁS POPULAR",
    "renewsEvery": "Se renueva cada 4 semanas",
    "cancelAnytime": "Cancela cuando quieras"
  },
  "onboarding": {
    "personalDetails": "Datos Personales",
    "firstName": "Nombre",
    "lastName": "Apellidos",
    "phone": "Teléfono",
    "verifyPhone": "Verificar Teléfono",
    "dateOfBirth": "Fecha de Nacimiento",
    "emergencyContact": "Contacto de Emergencia",
    "gdprConsent": "Acepto la política de privacidad y protección de datos",
    "waiverConsent": "Acepto la renuncia de responsabilidad y términos de uso",
    "continue": "Continuar"
  }
}
```

---

## 🚀 Deployment Checklist

### Before Launch

- [ ] Create Stripe products and get price IDs
- [ ] Deploy Cloud Functions (checkout, webhooks)
- [ ] Configure Stripe webhook endpoint
- [ ] Test with Stripe test mode
- [ ] Set up Firebase Phone Auth (enable in console)
- [ ] Add Firestore security rules
- [ ] Test referral flow end-to-end
- [ ] Verify EU VAT handling
- [ ] Test free trial promo (if applicable)
- [ ] Load membership plans into Firestore
- [ ] Test Customer Portal integration
- [ ] Set up Stripe subscription renewal reminders
- [ ] Configure email notifications (welcome, renewal, failed payment)

### Post-Launch Monitoring

- Monitor Stripe webhooks (check failed events)
- Track conversion rates (landing → payment → success)
- Monitor subscription churn
- Check for failed payments
- Review customer support tickets for friction points

---

## 📝 Implementation Priority

### Phase 1 (MVP - 1-2 weeks)
1. ✅ TypeScript types
2. Join landing screen
3. Basic signup (email/password only, skip OTP)
4. Plan selection
5. Stripe Checkout integration
6. Success screen
7. Activation gate on booking

### Phase 2 (Full Features - 1 week)
8. Phone OTP verification
9. GDPR/waiver checkboxes
10. Referral code system
11. Customer Portal integration
12. Credits tracking on booking

### Phase 3 (Advanced - 1 week)
13. Free trial promo support
14. Pause functionality
15. Spanish localization
16. Email notifications
17. Analytics tracking

---

**Status**: Types completed ✅ | Screens ready to build 🚧 | ~3-4 weeks total implementation
**Next Step**: Build join landing screen → Details form → Plan selection → Payment
