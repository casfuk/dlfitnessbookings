import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { useAuth } from '@/contexts/AuthContext';
import { collection, addDoc, Timestamp } from 'firebase/firestore';
import { db, functions } from '@/config/firebase';
import { httpsCallable } from 'firebase/functions';
import { ThemedText } from '@/components/themed-text';

export default function AdminScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [instructor, setInstructor] = useState('');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD
  const [startTime, setStartTime] = useState('18:30');
  const [endTime, setEndTime] = useState('19:30');
  const [duration, setDuration] = useState('60');
  const [capacity, setCapacity] = useState('12');
  const [creditsRequired, setCreditsRequired] = useState('1');
  const [intensity, setIntensity] = useState('');
  const [centreId, setCentreId] = useState('benalua'); // Default to benalua
  const [loading, setLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const handleCreateClass = async () => {
    // Validation
    if (!name || !instructor || !location || !date || !startTime || !endTime) {
      Alert.alert(t('common.error'), 'Please fill in all required fields');
      return;
    }

    if (!user) {
      Alert.alert(t('common.error'), 'You must be logged in');
      return;
    }

    setLoading(true);

    try {
      // Parse date and create Timestamp
      const classDate = new Date(date);

      const newClass = {
        centreId, // Required for multi-centre architecture
        name,
        description: description || 'No description provided',
        instructor,
        location,
        date: Timestamp.fromDate(classDate),
        startTime,
        endTime,
        duration: parseInt(duration),
        capacity: parseInt(capacity),
        bookedCount: 0,
        waitlistCount: 0,
        creditsRequired: parseInt(creditsRequired),
        intensity: intensity || 'MODERATE',
        requiresPass: false,
        isClosed: false,
        createdBy: user.uid,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      };

      await addDoc(collection(db, 'classes'), newClass);

      Alert.alert(t('common.success'), 'Class created successfully!');

      // Reset form
      setName('');
      setDescription('');
      setInstructor('');
      setLocation('');
      setIntensity('');
      // Keep date/time/capacity as defaults for convenience
    } catch (error: any) {
      console.error('Error creating class:', error);
      Alert.alert(t('common.error'), error.message || 'Failed to create class');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAllClasses = async () => {
    Alert.alert(
      'Delete All Classes',
      `Are you sure you want to delete ALL classes for centre "${centreId}"? This action cannot be undone!`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete All',
          style: 'destructive',
          onPress: async () => {
            setDeleteLoading(true);
            try {
              const batchDeleteFunction = httpsCallable(functions, 'batchDeleteAllClasses');
              const result = await batchDeleteFunction({ centreId });

              const data = result.data as { success: boolean; deletedCount: number; message: string };

              Alert.alert(
                'Success',
                `${data.message}\n\nDeleted ${data.deletedCount} classes.`
              );
            } catch (error: any) {
              console.error('Error deleting classes:', error);
              Alert.alert(
                'Error',
                error.message || 'Failed to delete classes. Please try again.'
              );
            } finally {
              setDeleteLoading(false);
            }
          },
        },
      ]
    );
  };

  const quickFillSample = () => {
    setName('HIIT Power');
    setDescription('High-intensity interval training for strength and conditioning');
    setInstructor('John Smith');
    setLocation('Studio A');
    setIntensity('POWER');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
        <View style={styles.header}>
          <ThemedText type="title" style={styles.title}>Create Class</ThemedText>
          <TouchableOpacity onPress={quickFillSample} style={styles.quickFillButton}>
            <Text style={styles.quickFillText}>Quick Fill Sample</Text>
          </TouchableOpacity>
        </View>

        {/* Class Name */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Class Name *</Text>
          <TextInput
            style={styles.input}
            value={name}
            onChangeText={setName}
            placeholder="e.g., HIIT Power, Yoga Flow"
            placeholderTextColor={Colors.darkGray}
          />
        </View>

        {/* Description */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.textArea]}
            value={description}
            onChangeText={setDescription}
            placeholder="Class description"
            placeholderTextColor={Colors.darkGray}
            multiline
            numberOfLines={3}
          />
        </View>

        {/* Instructor */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Instructor/Coach *</Text>
          <TextInput
            style={styles.input}
            value={instructor}
            onChangeText={setInstructor}
            placeholder="e.g., John Smith"
            placeholderTextColor={Colors.darkGray}
          />
        </View>

        {/* Location */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            value={location}
            onChangeText={setLocation}
            placeholder="e.g., Studio A, Main Room"
            placeholderTextColor={Colors.darkGray}
          />
        </View>

        {/* Date */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Date * (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="2025-11-07"
            placeholderTextColor={Colors.darkGray}
          />
        </View>

        {/* Time Row */}
        <View style={styles.row}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Start Time * (HH:MM)</Text>
            <TextInput
              style={styles.input}
              value={startTime}
              onChangeText={setStartTime}
              placeholder="18:30"
              placeholderTextColor={Colors.darkGray}
            />
          </View>

          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>End Time * (HH:MM)</Text>
            <TextInput
              style={styles.input}
              value={endTime}
              onChangeText={setEndTime}
              placeholder="19:30"
              placeholderTextColor={Colors.darkGray}
            />
          </View>
        </View>

        {/* Capacity Row */}
        <View style={styles.row}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Duration (minutes)</Text>
            <TextInput
              style={styles.input}
              value={duration}
              onChangeText={setDuration}
              placeholder="60"
              placeholderTextColor={Colors.darkGray}
              keyboardType="number-pad"
            />
          </View>

          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Capacity</Text>
            <TextInput
              style={styles.input}
              value={capacity}
              onChangeText={setCapacity}
              placeholder="12"
              placeholderTextColor={Colors.darkGray}
              keyboardType="number-pad"
            />
          </View>
        </View>

        {/* Credits & Intensity Row */}
        <View style={styles.row}>
          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Credits Required</Text>
            <TextInput
              style={styles.input}
              value={creditsRequired}
              onChangeText={setCreditsRequired}
              placeholder="1"
              placeholderTextColor={Colors.darkGray}
              keyboardType="number-pad"
            />
          </View>

          <View style={[styles.formGroup, styles.halfWidth]}>
            <Text style={styles.label}>Intensity</Text>
            <TextInput
              style={styles.input}
              value={intensity}
              onChangeText={setIntensity}
              placeholder="POWER, FLOW, etc."
              placeholderTextColor={Colors.darkGray}
            />
          </View>
        </View>

        {/* Centre ID */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Centre ID *</Text>
          <TextInput
            style={styles.input}
            value={centreId}
            onChangeText={setCentreId}
            placeholder="benalua"
            placeholderTextColor={Colors.darkGray}
          />
          <Text style={styles.helperText}>
            Multi-centre architecture: All classes must belong to a centre
          </Text>
        </View>

        {/* Create Button */}
        <TouchableOpacity
          style={[styles.createButton, loading && styles.createButtonDisabled]}
          onPress={handleCreateClass}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text style={styles.createButtonText}>Create Class</Text>
          )}
        </TouchableOpacity>

        {/* Danger Zone */}
        <View style={styles.dangerZone}>
          <Text style={styles.dangerZoneTitle}>Danger Zone</Text>
          <Text style={styles.dangerZoneDescription}>
            Delete all classes for the selected centre. This action cannot be undone.
          </Text>
          <TouchableOpacity
            style={[styles.deleteButton, deleteLoading && styles.deleteButtonDisabled]}
            onPress={handleDeleteAllClasses}
            disabled={deleteLoading}
          >
            {deleteLoading ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <Text style={styles.deleteButtonText}>Delete All Classes ({centreId})</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.bottomSpacer} />
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  quickFillButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: Colors.lightGray,
    borderRadius: 8,
  },
  quickFillText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: Colors.white,
    color: Colors.black,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfWidth: {
    flex: 1,
  },
  createButton: {
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 24,
    minHeight: 52,
    justifyContent: 'center',
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: Colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
  helperText: {
    fontSize: 12,
    color: Colors.darkGray,
    marginTop: 4,
    fontStyle: 'italic',
  },
  dangerZone: {
    marginTop: 40,
    padding: 20,
    backgroundColor: '#FFF5F5',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FEE2E2',
  },
  dangerZoneTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#DC2626',
    marginBottom: 8,
  },
  dangerZoneDescription: {
    fontSize: 14,
    color: '#991B1B',
    marginBottom: 16,
    lineHeight: 20,
  },
  deleteButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    minHeight: 44,
    justifyContent: 'center',
  },
  deleteButtonDisabled: {
    opacity: 0.6,
  },
  deleteButtonText: {
    color: Colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  bottomSpacer: {
    height: 40,
  },
});
