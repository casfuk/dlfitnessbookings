import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function DetailsScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{ plan: string; price: string; stripePriceId: string }>();

  // Form state
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [emergencyRelationship, setEmergencyRelationship] = useState('');
  const [marketingConsent, setMarketingConsent] = useState(false);
  const [gdprAccepted, setGdprAccepted] = useState(false);
  const [waiverAccepted, setWaiverAccepted] = useState(false);
  const [loading, setLoading] = useState(false);

  const formatSpanishPhone = (value: string) => {
    // Remove all non-digits
    const digits = value.replace(/\D/g, '');

    // Spain format: +34 XXX XX XX XX
    if (digits.startsWith('34')) {
      const number = digits.slice(2);
      if (number.length <= 3) return `+34 ${number}`;
      if (number.length <= 5) return `+34 ${number.slice(0, 3)} ${number.slice(3)}`;
      if (number.length <= 7) return `+34 ${number.slice(0, 3)} ${number.slice(3, 5)} ${number.slice(5)}`;
      return `+34 ${number.slice(0, 3)} ${number.slice(3, 5)} ${number.slice(5, 7)} ${number.slice(7, 9)}`;
    }

    // If no country code, add +34
    if (digits.length > 0) {
      if (digits.length <= 3) return `+34 ${digits}`;
      if (digits.length <= 5) return `+34 ${digits.slice(0, 3)} ${digits.slice(3)}`;
      if (digits.length <= 7) return `+34 ${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5)}`;
      return `+34 ${digits.slice(0, 3)} ${digits.slice(3, 5)} ${digits.slice(5, 7)} ${digits.slice(7, 9)}`;
    }

    return value;
  };

  const validateEmail = (email: string) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const validateForm = () => {
    if (!firstName.trim()) {
      Alert.alert(t('common.error'), t('onboarding.firstNameRequired'));
      return false;
    }
    if (!lastName.trim()) {
      Alert.alert(t('common.error'), t('onboarding.lastNameRequired'));
      return false;
    }
    if (!email.trim() || !validateEmail(email)) {
      Alert.alert(t('common.error'), t('onboarding.validEmailRequired'));
      return false;
    }
    if (!phone.trim()) {
      Alert.alert(t('common.error'), t('onboarding.phoneRequired'));
      return false;
    }
    if (!gdprAccepted) {
      Alert.alert(t('common.error'), t('onboarding.gdprRequired'));
      return false;
    }
    if (!waiverAccepted) {
      Alert.alert(t('common.error'), t('onboarding.waiverRequired'));
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    if (!validateForm()) return;

    // TODO: In production, verify phone with OTP here
    // For now, we'll skip phone verification

    // Navigate to plan confirmation
    router.push({
      pathname: '/(onboarding)/plan',
      params: {
        ...params,
        firstName,
        lastName,
        email,
        phone,
        dateOfBirth,
        emergencyName,
        emergencyPhone,
        emergencyRelationship,
        marketingConsent: marketingConsent.toString(),
      }
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <IconSymbol name="arrow.left" size={24} color={Colors.black} />
            </TouchableOpacity>
            <Text style={styles.title}>{t('onboarding.personalDetails')}</Text>
            <Text style={styles.subtitle}>{t('onboarding.detailsSubtitle')}</Text>
          </View>

          {/* Form Fields */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('onboarding.basicInfo')}</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('onboarding.firstName')} *</Text>
              <TextInput
                style={styles.input}
                value={firstName}
                onChangeText={setFirstName}
                placeholder={t('onboarding.firstNamePlaceholder')}
                placeholderTextColor={Colors.darkGray}
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('onboarding.lastName')} *</Text>
              <TextInput
                style={styles.input}
                value={lastName}
                onChangeText={setLastName}
                placeholder={t('onboarding.lastNamePlaceholder')}
                placeholderTextColor={Colors.darkGray}
                autoCapitalize="words"
                autoCorrect={false}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('common.email')} *</Text>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="email@example.com"
                placeholderTextColor={Colors.darkGray}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('onboarding.phone')} *</Text>
              <View style={styles.phoneRow}>
                <TextInput
                  style={[styles.input, styles.phoneInput]}
                  value={phone}
                  onChangeText={(text) => setPhone(formatSpanishPhone(text))}
                  placeholder="+34 XXX XX XX XX"
                  placeholderTextColor={Colors.darkGray}
                  keyboardType="phone-pad"
                  maxLength={18}
                />
                {/* TODO: Add verify button that triggers OTP modal */}
                {phoneVerified && (
                  <IconSymbol name="checkmark.circle.fill" size={24} color={Colors.success} />
                )}
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('onboarding.dateOfBirth')}</Text>
              <TextInput
                style={styles.input}
                value={dateOfBirth}
                onChangeText={setDateOfBirth}
                placeholder="DD/MM/YYYY"
                placeholderTextColor={Colors.darkGray}
                keyboardType="numbers-and-punctuation"
                maxLength={10}
              />
            </View>
          </View>

          {/* Emergency Contact */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('onboarding.emergencyContact')}</Text>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('onboarding.emergencyName')}</Text>
              <TextInput
                style={styles.input}
                value={emergencyName}
                onChangeText={setEmergencyName}
                placeholder={t('onboarding.emergencyNamePlaceholder')}
                placeholderTextColor={Colors.darkGray}
                autoCapitalize="words"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('onboarding.emergencyPhone')}</Text>
              <TextInput
                style={styles.input}
                value={emergencyPhone}
                onChangeText={(text) => setEmergencyPhone(formatSpanishPhone(text))}
                placeholder="+34 XXX XX XX XX"
                placeholderTextColor={Colors.darkGray}
                keyboardType="phone-pad"
                maxLength={18}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>{t('onboarding.relationship')}</Text>
              <TextInput
                style={styles.input}
                value={emergencyRelationship}
                onChangeText={setEmergencyRelationship}
                placeholder={t('onboarding.relationshipPlaceholder')}
                placeholderTextColor={Colors.darkGray}
                autoCapitalize="words"
              />
            </View>
          </View>

          {/* Consents */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('onboarding.consentsTitle')}</Text>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setMarketingConsent(!marketingConsent)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, marketingConsent && styles.checkboxChecked]}>
                {marketingConsent && (
                  <IconSymbol name="checkmark" size={16} color={Colors.white} />
                )}
              </View>
              <Text style={styles.checkboxLabel}>{t('onboarding.marketingConsent')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setGdprAccepted(!gdprAccepted)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, gdprAccepted && styles.checkboxChecked]}>
                {gdprAccepted && (
                  <IconSymbol name="checkmark" size={16} color={Colors.white} />
                )}
              </View>
              <Text style={styles.checkboxLabel}>
                {t('onboarding.gdprConsent')} *
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setWaiverAccepted(!waiverAccepted)}
              activeOpacity={0.7}
            >
              <View style={[styles.checkbox, waiverAccepted && styles.checkboxChecked]}>
                {waiverAccepted && (
                  <IconSymbol name="checkmark" size={16} color={Colors.white} />
                )}
              </View>
              <Text style={styles.checkboxLabel}>
                {t('onboarding.waiverConsent')} *
              </Text>
            </TouchableOpacity>
          </View>

          {/* Continue Button */}
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <>
                <Text style={styles.continueButtonText}>{t('onboarding.continue')}</Text>
                <IconSymbol name="arrow.right" size={20} color={Colors.white} />
              </>
            )}
          </TouchableOpacity>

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
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 32,
  },
  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
    lineHeight: 24,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 16,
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
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  phoneInput: {
    flex: 1,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    minHeight: 44,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderWidth: 2,
    borderColor: Colors.border,
    borderRadius: 6,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkboxLabel: {
    fontSize: 14,
    color: Colors.black,
    flex: 1,
    lineHeight: 20,
  },
  continueButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 24,
    minHeight: 52,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  bottomSpacer: {
    height: 40,
  },
});
