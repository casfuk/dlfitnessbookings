/**
 * Seed Next Week's Classes for DLFitness Benalúa
 *
 * Creates classes for next week with specific schedule and parameters:
 * - Trainer: Toni
 * - Duration: 47 minutes
 * - Max clients: 18
 * - Centre: Benalúa
 *
 * Usage:
 * npx ts-node scripts/seedNextWeekClasses.ts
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

const db = admin.firestore();

// Class type definitions with emojis and Spanish descriptions
const classTypes = [
  {
    name: '🫀 DYNAMICS⚡️',
    description: 'Full body, alta intensidad + cardio + implementos. Ideal para quemar y resistir.',
    intensity: 'HIGH',
    level: 'Intermedio/Avanzado',
  },
  {
    name: '🔥 LONGEVITY 💪',
    description: 'Fuerza funcional + core, bajo impacto.',
    intensity: 'LOW',
    level: 'Principiante a Avanzado',
  },
  {
    name: '💪 FITNESS ⚡️',
    description: 'Ejercicios básicos con barra, tonificación total.',
    intensity: 'MEDIUM',
    level: 'Todos los niveles',
  },
  {
    name: '🤩 ATHLETICS 🏃',
    description: 'Peso corporal, HIIT, calistenia. Full body.',
    intensity: 'MEDIUM',
    level: 'Principiante a Avanzado',
  },
  {
    name: '🍑 SCULPT 💪',
    description: 'Glúteos + abdominales + piernas. Rápido y dinámico. Bajo impacto.',
    intensity: 'LOW',
    level: 'Todos los niveles',
  },
  {
    name: '🫀 METABOLICS 🏋️',
    description: 'HIIT + fuerza + burn. Movimientos combinados.',
    intensity: 'HIGH',
    level: 'Intermedio/Avanzado',
  },
];

// Weekly schedule template
const weekSchedule = {
  1: ['07:00', '08:00', '09:30', '18:00', '19:00', '20:00'], // Monday
  2: ['14:30', '15:30', '18:30', '19:30'], // Tuesday
  3: ['07:00', '08:00', '09:30', '18:00', '19:00', '20:00'], // Wednesday
  4: ['14:30', '15:30', '18:30', '19:30'], // Thursday
  5: ['07:00', '08:00', '09:30', '18:00', '19:00', '20:00'], // Friday
  6: ['09:30'], // Saturday
};

// Get next Monday's date
function getNextMonday(): Date {
  const today = new Date();
  const dayOfWeek = today.getDay(); // 0 = Sunday, 1 = Monday, ...
  const daysUntilMonday = dayOfWeek === 0 ? 1 : 8 - dayOfWeek; // If Sunday, next day; else days until next Monday

  const nextMonday = new Date(today);
  nextMonday.setDate(today.getDate() + daysUntilMonday);
  nextMonday.setHours(0, 0, 0, 0);

  return nextMonday;
}

// Calculate end time based on start time and duration
function calculateEndTime(startTime: string, durationMinutes: number): string {
  const [hours, minutes] = startTime.split(':').map(Number);
  const totalMinutes = hours * 60 + minutes + durationMinutes;
  const endHours = Math.floor(totalMinutes / 60);
  const endMinutes = totalMinutes % 60;
  return `${String(endHours).padStart(2, '0')}:${String(endMinutes).padStart(2, '0')}`;
}

// Seed next week's classes
async function seedNextWeekClasses() {
  const centreId = 'benalua';
  const trainer = 'Toni';
  const duration = 47;
  const maxClients = 18;
  const location = 'Studio Principal';

  console.log('🌱 Seeding next week\'s classes for DLFitness Benalúa...\n');
  console.log(`📅 Starting from: ${getNextMonday().toDateString()}\n`);

  try {
    let totalCreated = 0;
    let classTypeIndex = 0; // For rotating through class types

    // Iterate through each day of the week
    for (const [dayOfWeek, timeSlots] of Object.entries(weekSchedule)) {
      const dayNumber = parseInt(dayOfWeek);
      const classDate = new Date(getNextMonday());
      classDate.setDate(classDate.getDate() + (dayNumber - 1)); // Monday = 0, Tuesday = 1, etc.

      const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
      console.log(`📅 Creating classes for ${dayNames[dayNumber - 1]}, ${classDate.toDateString()}`);

      // Create classes for each time slot
      for (const startTime of timeSlots) {
        const classType = classTypes[classTypeIndex % classTypes.length];
        classTypeIndex++;

        const classData = {
          centreId: centreId,
          name: classType.name,
          description: classType.description,
          instructor: trainer,
          date: admin.firestore.Timestamp.fromDate(classDate),
          startTime: startTime,
          endTime: calculateEndTime(startTime, duration),
          duration: duration,
          capacity: maxClients,
          bookedCount: 0,
          waitlistCount: 0,
          creditsRequired: 1,
          location: location,
          intensity: classType.intensity,
          tags: [classType.level, classType.intensity],
          requiresPass: true,
          isClosed: false,
          status: 'available',
          createdBy: 'system',
          createdAt: admin.firestore.Timestamp.now(),
        };

        await db.collection('classes').add(classData);
        totalCreated++;
        console.log(`  ✅ ${classType.name} - ${startTime} (${duration} min)`);
      }

      console.log('');
    }

    console.log(`\n✨ Successfully created ${totalCreated} classes for next week!`);
    console.log('🎉 Next week\'s schedule is ready!\n');

    // Summary
    console.log('📊 Summary:');
    console.log('   Trainer: Toni');
    console.log('   Duration: 47 minutes');
    console.log('   Max clients: 18');
    console.log('   Centre: Benalúa');
    console.log(`   Total classes: ${totalCreated}\n`);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding classes:', error);
    process.exit(1);
  }
}

seedNextWeekClasses();
