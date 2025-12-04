const { initializeApp } = require('firebase/app');
const { getFirestore, collection, getDocs } = require('firebase/firestore');

const firebaseConfig = {
  apiKey: "AIzaSyBKSQ9r2DINWWrjxuOSf3siunJ_8RlfFhA",
  authDomain: "dlfitness-bookings.firebaseapp.com",
  projectId: "dlfitness-bookings",
  storageBucket: "dlfitness-bookings.firebasestorage.app",
  messagingSenderId: "264214664633",
  appId: "1:264214664633:web:0e9a8c9e4b7b930aea9268"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function testRead() {
  try {
    const snapshot = await getDocs(collection(db, 'classes'));
    console.log(`Found ${snapshot.size} classes`);

    if (snapshot.size > 0) {
      snapshot.forEach(doc => {
        const data = doc.data();
        const dateStr = data.date?.toDate ? data.date.toDate().toDateString() : 'N/A';
        console.log(`- ${data.name} on ${dateStr} at ${data.startTime}`);
      });
    }

    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
}

testRead();
