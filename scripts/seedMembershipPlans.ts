/**
 * Seed Membership Plans to Firestore
 *
 * This script creates the FIT and PRO membership plans in Firestore.
 * Run once during initial setup.
 *
 * Usage:
 * 1. Install ts-node: npm install -g ts-node
 * 2. Run: ts-node scripts/seedMembershipPlans.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc } from 'firebase/firestore';

// Firebase config - replace with your actual config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const membershipPlans = [
  {
    id: 'FIT',
    type: 'FIT',
    name: 'FIT Plan',
    price: 59.99,
    sessions: 8,
    cycleDays: 28,
    stripePriceId: 'price_fit_monthly', // Replace with actual Stripe Price ID
    features: [
      '8 classes per 4 weeks',
      'Flexible scheduling',
      'Cancel anytime',
      'All class types included',
      'Book up to 7 days ahead'
    ],
    renewalCadence: '28 days',
    description: 'Perfect for getting started with your fitness journey',
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: 'PRO',
    type: 'PRO',
    name: 'PRO Plan',
    price: 79.99,
    sessions: 12,
    cycleDays: 28,
    stripePriceId: 'price_pro_monthly', // Replace with actual Stripe Price ID
    features: [
      '12 classes per 4 weeks',
      'Priority booking',
      'Flexible scheduling',
      'Cancel anytime',
      'All class types included',
      '1 guest pass per month',
      'Book up to 14 days ahead'
    ],
    renewalCadence: '28 days',
    description: 'For dedicated fitness enthusiasts',
    active: true,
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

async function seedPlans() {
  console.log('🌱 Seeding membership plans...');

  try {
    for (const plan of membershipPlans) {
      const { id, ...planData } = plan;

      await setDoc(doc(db, 'membershipPlans', id), planData);
      console.log(`✅ Created ${plan.name} (${id})`);
    }

    console.log('\n✨ All membership plans seeded successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding plans:', error);
    process.exit(1);
  }
}

seedPlans();
