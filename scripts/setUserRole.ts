/**
 * Set User Role and Custom Claims
 *
 * Sets Firebase Auth custom claims for role-based access control.
 *
 * Usage:
 * npx ts-node scripts/setUserRole.ts <email> <role> [centreId]
 *
 * Examples:
 * npx ts-node scripts/setUserRole.ts user@example.com superAdmin
 * npx ts-node scripts/setUserRole.ts admin@example.com admin benalua
 * npx ts-node scripts/setUserRole.ts coach@example.com coach benalua
 * npx ts-node scripts/setUserRole.ts member@example.com member benalua
 */

import admin from 'firebase-admin';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync, existsSync } from 'fs';

// Get __dirname equivalent in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Admin SDK
const serviceAccountPath = join(__dirname, 'serviceAccountKey.json');

if (!existsSync(serviceAccountPath)) {
  console.error('❌ Service account key not found!');
  console.error('\nPlease follow these steps:');
  console.error('1. Go to Firebase Console > Project Settings > Service Accounts');
  console.error('2. Click "Generate New Private Key"');
  console.error('3. Save the file as scripts/serviceAccountKey.json');
  console.error('4. Run this script again\n');
  process.exit(1);
}

const serviceAccount = JSON.parse(readFileSync(serviceAccountPath, 'utf8'));

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
  projectId: 'dlfitness-bookings',
});

async function setUserRole() {
  const email = process.argv[2];
  const role = process.argv[3];
  const centreId = process.argv[4];

  if (!email || !role) {
    console.error('❌ Missing required arguments!\n');
    console.error('Usage: npx ts-node scripts/setUserRole.ts <email> <role> [centreId]\n');
    console.error('Roles: superAdmin, admin, coach, member\n');
    console.error('Examples:');
    console.error('  npx ts-node scripts/setUserRole.ts user@example.com superAdmin');
    console.error('  npx ts-node scripts/setUserRole.ts admin@example.com admin benalua\n');
    process.exit(1);
  }

  const validRoles = ['superAdmin', 'admin', 'coach', 'member'];
  if (!validRoles.includes(role)) {
    console.error(`❌ Invalid role: ${role}`);
    console.error(`Valid roles: ${validRoles.join(', ')}\n`);
    process.exit(1);
  }

  // Validate centreId is provided for non-superAdmin roles
  if (role !== 'superAdmin' && !centreId) {
    console.error(`❌ centreId is required for role: ${role}`);
    console.error('Example: npx ts-node scripts/setUserRole.ts admin@example.com admin benalua\n');
    process.exit(1);
  }

  try {
    console.log(`🔍 Finding user with email: ${email}...`);

    // Get user by email
    const user = await admin.auth().getUserByEmail(email);

    console.log(`✅ Found user: ${user.displayName || user.email}`);
    console.log(`   UID: ${user.uid}\n`);

    // Set custom claims
    const customClaims: any = { role };

    if (role !== 'superAdmin' && centreId) {
      customClaims.centreId = centreId;
    }

    await admin.auth().setCustomUserClaims(user.uid, customClaims);

    console.log('✨ Successfully set custom claims:');
    console.log(`   Role: ${role}`);
    if (centreId) {
      console.log(`   Centre ID: ${centreId}`);
    }
    console.log('\n🎉 User role updated successfully!');
    console.log('\n⚠️  Note: User must sign out and sign back in for changes to take effect.\n');

    process.exit(0);
  } catch (error: any) {
    if (error.code === 'auth/user-not-found') {
      console.error(`❌ User not found with email: ${email}`);
      console.error('Please make sure the user has created an account first.\n');
    } else {
      console.error('❌ Error setting user role:', error.message);
    }
    process.exit(1);
  }
}

setUserRole();
