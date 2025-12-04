/**
 * Batch Delete All Classes from Firestore (Admin SDK)
 *
 * Uses Firebase Admin SDK to batch delete all classes.
 * Admin SDK bypasses security rules, so this works for cleanup.
 *
 * Setup:
 * 1. Download service account key from Firebase Console:
 *    Project Settings > Service Accounts > Generate New Private Key
 * 2. Save as scripts/serviceAccountKey.json (gitignored)
 * 3. Run: npx ts-node scripts/batchDeleteClasses.ts
 *
 * Usage:
 * npx ts-node scripts/batchDeleteClasses.ts
 */

import * as admin from 'firebase-admin';
import * as path from 'path';
import * as fs from 'fs';

// Initialize Admin SDK
const serviceAccountPath = path.join(__dirname, 'serviceAccountKey.json');

if (!fs.existsSync(serviceAccountPath)) {
  console.error('❌ Service account key not found!');
  console.error('\nPlease follow these steps:');
  console.error('1. Go to Firebase Console > Project Settings > Service Accounts');
  console.error('2. Click "Generate New Private Key"');
  console.error('3. Save the file as scripts/serviceAccountKey.json');
  console.error('4. Run this script again\n');
  process.exit(1);
}

const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'dlfitness-bookings',
});

const db = admin.firestore();

async function batchDeleteClasses() {
  console.log('🗑️  Starting batch deletion of all classes...\n');

  try {
    const classesRef = db.collection('classes');
    const snapshot = await classesRef.get();

    if (snapshot.empty) {
      console.log('ℹ️  No classes found to delete.\n');
      process.exit(0);
    }

    console.log(`📋 Found ${snapshot.size} classes to delete\n`);

    // Batch delete in chunks of 500 (Firestore batch limit)
    const batchSize = 500;
    let deletedCount = 0;

    for (let i = 0; i < snapshot.docs.length; i += batchSize) {
      const batch = db.batch();
      const chunk = snapshot.docs.slice(i, i + batchSize);

      chunk.forEach((doc) => {
        batch.delete(doc.ref);
      });

      await batch.commit();
      deletedCount += chunk.length;

      console.log(`✅ Deleted ${deletedCount}/${snapshot.size} classes...`);
    }

    console.log(`\n✨ Successfully deleted ${deletedCount} classes using batch operations!`);
    console.log('🎉 Ready to reseed with new schema!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during batch deletion:', error);
    process.exit(1);
  }
}

batchDeleteClasses();
