/**
 * Delete All Classes from Firestore
 *
 * Removes all classes from the classes collection.
 * Use before reseeding with updated schema.
 *
 * Usage:
 * npx ts-node scripts/deleteAllClasses.ts
 */

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, getDocs, deleteDoc, doc } from 'firebase/firestore';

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

async function deleteAllClasses() {
  console.log('🗑️  Deleting all classes...\n');

  try {
    const classesRef = collection(db, 'classes');
    const snapshot = await getDocs(classesRef);

    console.log(`Found ${snapshot.size} classes to delete\n`);

    let deleted = 0;
    for (const docSnapshot of snapshot.docs) {
      await deleteDoc(doc(db, 'classes', docSnapshot.id));
      deleted++;
      if (deleted % 10 === 0) {
        console.log(`Deleted ${deleted}/${snapshot.size} classes...`);
      }
    }

    console.log(`\n✨ Successfully deleted ${deleted} classes!`);
    console.log('🎉 Ready to reseed with new schema!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error deleting classes:', error);
    process.exit(1);
  }
}

deleteAllClasses();
