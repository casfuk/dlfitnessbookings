/**
 * Seed Fitness Classes to Firestore (Admin SDK)
 *
 * Creates sample classes for the next 2 weeks with all 6 class types.
 * Uses Admin SDK to bypass security rules during development.
 *
 * Usage:
 * npx ts-node scripts/seedClassesAdmin.ts [centreId]
 * Example: npx ts-node scripts/seedClassesAdmin.ts benalua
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

// Class type definitions
const classTypes = [
  {
    name: 'DYNAMICS',
    description: 'Entrenamiento full body con ejercicios compuestos. Alta intensidad, cardio e implementos. Ideal para quemar y resistir.',
    intensity: 'HIGH',
    level: 'Intermedio / Avanzado',
    duration: 50,
    color: '#FF6B6B',
  },
  {
    name: 'LONGEVITY',
    description: 'Fuerza funcional y dinámica con ejercicios tradicionales y core. Series largas al tempo. Bajo impacto.',
    intensity: 'LOW',
    level: 'Principiante a Avanzado',
    duration: 50,
    color: '#4ECDC4',
  },
  {
    name: 'FITNESS',
    description: 'Clase base de DLFitness centrada en ejercicios fundamentales con barra. Tonificación total. Bajo impacto. Mejora técnica, control y fuerza.',
    intensity: 'MEDIUM',
    level: 'Todos los niveles',
    duration: 50,
    color: '#95E1D3',
  },
  {
    name: 'ATHLETICS',
    description: 'Entrenamiento con base aeróbica y peso corporal. Calistenia y potencia. Full body, HIIT, Burn.',
    intensity: 'MEDIUM',
    level: 'Principiante a Avanzado',
    duration: 50,
    color: '#F38181',
  },
  {
    name: 'SCULPT',
    description: 'Ejercicios específicos para glúteos, abdominales y piernas. Rápido y dinámico. Bajo impacto.',
    intensity: 'LOW',
    level: 'Todos los niveles',
    duration: 45,
    color: '#AA96DA',
  },
  {
    name: 'METABOLICS',
    description: 'Ejercicios de fuerza clásicos, pliométricos y aeróbicos combinados. HIIT y movimientos conscientes. Bajo impacto.',
    intensity: 'HIGH',
    level: 'Intermedio / Avanzado',
    duration: 50,
    color: '#FCBAD3',
  },
];

// Coaches
const coaches = ['Ana García', 'Carlos Ruiz', 'María López', 'David Torres'];

// Locations
const locations = ['Studio Principal', 'Sala 2'];

// Time slots
const timeSlots = [
  { start: '07:00', end: '07:50' },
  { start: '08:30', end: '09:20' },
  { start: '10:00', end: '10:50' },
  { start: '12:30', end: '13:20' },
  { start: '18:00', end: '18:50' },
  { start: '19:30', end: '20:20' },
  { start: '20:45', end: '21:35' },
];

// Helper to get date for next N days
function getDateInDays(daysFromNow: number): Date {
  const date = new Date();
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(0, 0, 0, 0);
  return date;
}

// Helper to calculate end time
function calculateEndTime(startTime: string, duration: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + duration;
  const endHours = Math.floor(totalMinutes / 60);
  const endMinutes = totalMinutes % 60;
  return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
}

// Generate classes for the next 14 days
async function seedClasses() {
  // Get centreId from command line args, default to 'benalua'
  const centreId = process.argv[2] || 'benalua';

  console.log(`🌱 Seeding fitness classes for centre: ${centreId}...\n`);

  try {
    let totalCreated = 0;

    // Generate classes for next 14 days
    for (let day = 0; day < 14; day++) {
      const classDate = getDateInDays(day);
      const dayOfWeek = classDate.getDay();

      // Skip Sundays (0)
      if (dayOfWeek === 0) continue;

      console.log(`📅 Creating classes for ${classDate.toDateString()}`);

      // Determine number of classes for this day
      const numClasses = dayOfWeek === 6 ? 4 : 6; // Saturdays have fewer classes

      // Select random class types for this day
      const dayClassTypes = [...classTypes]
        .sort(() => Math.random() - 0.5)
        .slice(0, numClasses);

      // Create classes for this day
      for (let i = 0; i < numClasses; i++) {
        const classType = dayClassTypes[i];
        const timeSlot = timeSlots[i];
        const coach = coaches[Math.floor(Math.random() * coaches.length)];
        const location = locations[Math.floor(Math.random() * locations.length)];

        const classData = {
          centreId: centreId, // Required for multi-centre architecture
          name: classType.name,
          description: classType.description,
          instructor: coach,
          date: admin.firestore.Timestamp.fromDate(classDate),
          startTime: timeSlot.start,
          endTime: calculateEndTime(timeSlot.start, classType.duration),
          duration: classType.duration,
          capacity: 15,
          bookedCount: 0,
          waitlistCount: 0,
          creditsRequired: 1,
          location: location,
          intensity: classType.intensity,
          tags: [classType.level, classType.intensity],
          requiresPass: true,
          isClosed: false,
          createdBy: 'system',
          createdAt: admin.firestore.Timestamp.now(),
        };

        await db.collection('classes').add(classData);
        totalCreated++;
        console.log(`  ✅ ${classType.name} - ${timeSlot.start} with ${coach}`);
      }

      console.log('');
    }

    console.log(`\n✨ Successfully created ${totalCreated} classes!`);
    console.log('🎉 Your schedule is ready!\n');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding classes:', error);
    process.exit(1);
  }
}

seedClasses();
