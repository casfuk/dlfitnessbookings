/**
 * Seed DLFitness Centres
 *
 * Creates the initial centres in Firestore.
 * Start with benalua centre, can expand to 5 total centres later.
 *
 * Usage:
 * npx ts-node scripts/seedCentres.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, Timestamp } from 'firebase/firestore';

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyBKSQ9r2DINWWrjxuOSf3siunJ_8RlfFhA",
  authDomain: "dlfitness-bookings.firebaseapp.com",
  projectId: "dlfitness-bookings",
  storageBucket: "dlfitness-bookings.firebasestorage.app",
  messagingSenderId: "264214664633",
  appId: "1:264214664633:web:0e9a8c9e4b7b930aea9268",
  measurementId: "G-QXHJKET22B"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Centre definitions
const centres = [
  {
    id: 'benalua',
    name: 'DLFitness Benalúa',
    slug: 'benalua',
    address: 'Calle Ejemplo 123, Alicante',
    phone: '+34 965 123 456',
    email: 'benalua@dlfitness.com',
    timezone: 'Europe/Madrid',
    isActive: true,
    settings: {
      bookingWindowDays: 14, // Can book up to 14 days in advance
      cancellationWindowHours: 3, // Free cancellation up to 3 hours before
      checkInWindowMinutes: 15, // Check-in opens 15 minutes before class
    },
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
  },
  // Future centres:
  // { id: 'playa-san-juan', name: 'DLFitness Playa San Juan', slug: 'playa-san-juan', ... },
  // { id: 'ciudad-jardin', name: 'DLFitness Ciudad Jardín', slug: 'ciudad-jardin', ... },
  // { id: 'elche', name: 'DLFitness Elche', slug: 'elche', ... },
  // { id: 'torrevieja', name: 'DLFitness Torrevieja', slug: 'torrevieja', ... },
];

async function seedCentres() {
  console.log('🏢 Seeding DLFitness centres...\n');

  try {
    for (const centre of centres) {
      const centreRef = doc(db, 'centres', centre.id);
      await setDoc(centreRef, centre);
      console.log(`✅ Created centre: ${centre.name} (${centre.id})`);
    }

    console.log(`\n✨ Successfully seeded ${centres.length} centre(s)!`);
    console.log('🎉 Centres are ready!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding centres:', error);
    process.exit(1);
  }
}

seedCentres();
