# Multi-Centre Architecture Setup Guide

This document outlines the multi-centre architecture implementation and provides instructions for setup and usage.

## What Was Implemented

### 1. Batch Delete Script (`scripts/batchDeleteClasses.ts`)
- Uses Firebase Admin SDK to batch delete classes
- Bypasses security rules for administrative operations
- Deletes in chunks of 500 (Firestore batch limit)
- **Requires service account key to run**

### 2. Cloud Function (`functions/src/index.ts`)
- `batchDeleteAllClasses`: Callable function for authenticated deletion
- Role-based access control (admin/superAdmin only)
- Supports filtering by centreId
- Production-ready with proper error handling

### 3. Admin UI (`app/(tabs)/admin.tsx`)
- Added centreId field to class creation form
- "Danger Zone" section with delete button
- Calls Cloud Function with confirmation dialog
- Visual feedback during deletion

### 4. Updated Type System (`types/index.ts`)
- Added `UserRole` type and `Centre` interface
- Added `centreId` to `FitnessClass`, `Booking`, `WaitlistEntry`
- Updated all relevant types for multi-centre support

### 5. Firestore Security Rules (`firestore.rules`)
- Role-based access with custom claims
- Centre-based filtering for all operations
- SuperAdmin: full access to all centres
- Admin/Coach/Member: access only to assigned centre

## Setup Instructions

### Step 1: Get Service Account Key (for local script)

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `dlfitness-bookings`
3. Go to Project Settings > Service Accounts
4. Click "Generate New Private Key"
5. Save the file as `scripts/serviceAccountKey.json`
6. The file is already gitignored for security

### Step 2: Deploy Cloud Function

```bash
# Install Firebase CLI if you haven't already
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy the function
firebase deploy --only functions
```

### Step 3: Delete Old Classes

You have two options:

#### Option A: Using the Script (Recommended for First Time)

```bash
npx ts-node scripts/batchDeleteClasses.ts
```

This will delete all classes from Firestore using Admin SDK.

#### Option B: Using the Admin UI (Future Use)

1. Open the app and navigate to the Admin tab
2. Scroll to the "Danger Zone" section
3. Click "Delete All Classes (benalua)"
4. Confirm the deletion

**Note:** The UI option requires the Cloud Function to be deployed first.

### Step 4: Reseed Classes with centreId

Since the security rules are now active, use the Admin SDK version of the seed script:

```bash
# Seed classes for benalua centre using Admin SDK
npx ts-node scripts/seedClassesAdmin.ts benalua
```

This will create classes with the `centreId: 'benalua'` field, bypassing security rules using the Admin SDK.

**Note:** The original `scripts/seedClasses.ts` uses the client SDK and will fail with permission errors when security rules are active. Use `seedClassesAdmin.ts` for development/seeding.

### Step 5: Verify Security Rules Are Active

The security rules should already be deployed. To verify:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Navigate to Firestore Database > Rules
3. Ensure the rules match those in `firestore.rules`

## Usage

### Creating Classes (Admin)

1. Navigate to Admin tab
2. Fill in class details
3. **Important:** Verify the Centre ID field is set correctly (default: benalua)
4. Click "Create Class"

All new classes will automatically include the `centreId` field.

### Deleting Classes (Admin/SuperAdmin)

1. Navigate to Admin tab
2. Scroll to "Danger Zone"
3. Click "Delete All Classes (centreId)"
4. Confirm the action

This will delete all classes for the specified centre using the Cloud Function.

## Multi-Centre Architecture

### Data Model

Every document in these collections must have a `centreId` field:
- `classes` - fitness class sessions
- `bookings` - user bookings
- `users` - user profiles (except superAdmin)
- `waitlist` - waitlist entries

### Role-Based Access

**Custom Claims in Firebase Auth:**
- `role`: `superAdmin | admin | coach | member`
- `centreId`: The centre the user belongs to (required for non-superAdmin)

**Access Levels:**
- **SuperAdmin**: Full access to all centres and data
- **Admin**: Create/update/delete classes for their centre only
- **Coach**: Create/update/delete classes for their centre only
- **Member**: Book classes at their assigned centre

### Security Rules Summary

The security rules enforce:
1. All operations require authentication
2. SuperAdmin bypass all centre restrictions
3. Read operations: users can only see data from their centre
4. Write operations: users can only modify data for their centre
5. Users can manage their own bookings regardless of centre

## Future Centres

When adding new centres (e.g., playa-san-juan, ciudad-jardin):

1. Seed the centre in `centres` collection:
   ```bash
   npx ts-node scripts/seedCentres.ts
   ```
   (Update script to include new centres)

2. Seed classes for the new centre:
   ```bash
   npx ts-node scripts/seedClasses.ts <centreId>
   ```

3. Set user custom claims when creating accounts:
   ```javascript
   admin.auth().setCustomUserClaims(uid, {
     role: 'admin', // or 'coach', 'member'
     centreId: 'playa-san-juan'
   });
   ```

## Important Files

- `scripts/batchDeleteClasses.ts` - Admin SDK batch delete script
- `scripts/seedClassesAdmin.ts` - **[NEW]** Seed classes with Admin SDK (bypasses security rules)
- `scripts/seedClasses.ts` - Original seed script (client SDK - will fail with active security rules)
- `scripts/seedCentres.ts` - Seed centres collection
- `functions/src/index.ts` - Cloud Functions (including batch delete)
- `app/(tabs)/admin.tsx` - Admin UI with delete button and centreId field
- `firestore.rules` - Security rules with centre-based access
- `types/index.ts` - Type definitions with centreId
- `config/firebase.ts` - Firebase config with Functions SDK added
- `MULTI_CENTRE_SETUP.md` - This setup guide

## Troubleshooting

### Classes Not Showing Up
- Check that classes have `centreId` field
- Verify user has correct `centreId` in custom claims
- Check security rules are deployed

### Permission Denied on Delete
- For script: Ensure `serviceAccountKey.json` exists
- For UI: Ensure user has `admin` or `superAdmin` role in custom claims
- Ensure Cloud Function is deployed

### Cloud Function Not Found
- Run `firebase deploy --only functions`
- Check deployment logs: `firebase functions:log`

## Next Steps

1. Set up custom claims for test users
2. Test the admin UI with proper role/centreId claims
3. Create admin tools for managing user roles
4. Implement centre selection for superAdmin users
5. Add centre-based filtering to all services
