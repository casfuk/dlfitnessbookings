# Firebase Setup Guide

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard

## Step 2: Enable Authentication

1. In Firebase Console, go to **Build** > **Authentication**
2. Click "Get started"
3. Under "Sign-in method" tab, enable:
   - **Email/Password** (enable both Email and Email link options if needed)

## Step 3: Register Your App

1. In Project Overview, click the **Web** icon (</>)
2. Register your app with a nickname (e.g., "DLFitnessBookings")
3. Copy the Firebase configuration object

## Step 4: Update Firebase Config

Open `config/firebase.ts` and replace the placeholder values with your actual Firebase config:

```typescript
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_AUTH_DOMAIN",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_STORAGE_BUCKET",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

## Step 5: Test

After updating the config, restart your Expo dev server:
```bash
npm run start
```

Your Firebase Authentication is now ready to use!
