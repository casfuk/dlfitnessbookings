import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { format, addDays } from 'date-fns';

export default function PlanScreen() {
  const { t } = useTranslation();
  const params = useLocalSearchParams<{
    plan: string;
    price: string;
    stripePriceId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    marketingConsent: string;
  }>();

  const [referralCode, setReferralCode] = useState('');
  const [validatingCode, setValidatingCode] = useState(false);
  const [codeValidated, setCodeValidated] = useState(false);
  const [codeError, setCodeError] = useState('');

  // Calculate cycle dates
  const today = new Date();
  const cycleStart = today;
  const cycleEnd = addDays(today, 28);

  // Check if promo active (TODO: fetch from Firestore)
  const hasPromo = false;
  const promoText = '4 weeks free';

  const planDetails = {
    FIT: { name: 'FIT Plan', sessions: 8, features: ['8 classes', 'Flexible scheduling', 'Cancel anytime'] },
    PRO: { name: 'PRO Plan', sessions: 12, features: ['12 classes', 'Priority booking', 'Guest pass'] },
  };

  const selectedPlan = planDetails[params.plan as keyof typeof planDetails];

  const handleValidateReferralCode = async () => {
    if (!referralCode.trim()) return;

    setValidatingCode(true);
    setCodeError('');

    try {
      // TODO: Replace with actual Firestore query
      // const isValid = await validateReferralCode(referralCode);

      // Mock validation for now
      await new Promise(resolve => setTimeout(resolve, 1000));
      const isValid = referralCode.length >= 6; // Simple mock

      if (isValid) {
        setCodeValidated(true);
        Alert.alert(
          t('common.success'),
          t('onboarding.referralCodeValid')
        );
      } else {
        setCodeError(t('onboarding.referralCodeInvalid'));
      }
    } catch (error) {
      setCodeError(t('onboarding.referralCodeError'));
    } finally {
      setValidatingCode(false);
    }
  };

  const handleContinue = () => {
    if (hasPromo) {
      // Skip payment, go directly to success
      router.push({
        pathname: '/(onboarding)/success',
        params: {
          ...params,
          referralCode: codeValidated ? referralCode : '',
          skipPayment: 'true',
        }
      });
    } else {
      // Go to payment
      router.push({
        pathname: '/(onboarding)/pay',
        params: {
          ...params,
          referralCode: codeValidated ? referralCode : '',
        }
      });
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="arrow.left" size={24} color={Colors.black} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('onboarding.confirmPlan')}</Text>
        </View>

        {/* Plan Card */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <Text style={styles.planName}>{selectedPlan.name}</Text>
            {hasPromo && (
              <View style={styles.promoBadge}>
                <Text style={styles.promoText}>{promoText}</Text>
              </View>
            )}
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.currency}>€</Text>
            <Text style={styles.price}>{parseFloat(params.price).toFixed(0)}</Text>
            <Text style={styles.pricePeriod}>/{t('join.perMonth')}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailsContainer}>
            <View style={styles.detailRow}>
              <IconSymbol name="calendar" size={20} color={Colors.darkGray} />
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>{t('onboarding.firstCycle')}</Text>
                <Text style={styles.detailValue}>
                  {format(cycleStart, 'MMM d')} - {format(cycleEnd, 'MMM d, yyyy')}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <IconSymbol name="calendar.badge.clock" size={20} color={Colors.darkGray} />
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>{t('onboarding.sessions')}</Text>
                <Text style={styles.detailValue}>
                  {selectedPlan.sessions} {t('join.sessions')}
                </Text>
              </View>
            </View>

            <View style={styles.detailRow}>
              <IconSymbol name="arrow.clockwise" size={20} color={Colors.darkGray} />
              <View style={styles.detailTextContainer}>
                <Text style={styles.detailLabel}>{t('onboarding.renewal')}</Text>
                <Text style={styles.detailValue}>{t('join.renewsEvery')}</Text>
              </View>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.featuresContainer}>
            {selectedPlan.features.map((feature, index) => (
              <View key={index} style={styles.featureRow}>
                <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
                <Text style={styles.featureText}>{feature}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Referral Code Section */}
        <View style={styles.referralSection}>
          <Text style={styles.sectionTitle}>{t('onboarding.haveReferralCode')}</Text>
          <Text style={styles.sectionSubtitle}>
            {t('onboarding.referralCodeDescription')}
          </Text>

          <View style={styles.referralInputRow}>
            <TextInput
              style={[
                styles.referralInput,
                codeValidated && styles.referralInputValid,
                codeError && styles.referralInputError,
              ]}
              value={referralCode}
              onChangeText={(text) => {
                setReferralCode(text.toUpperCase());
                setCodeValidated(false);
                setCodeError('');
              }}
              placeholder="ABC123"
              placeholderTextColor={Colors.darkGray}
              autoCapitalize="characters"
              maxLength={10}
              editable={!codeValidated}
            />

            {!codeValidated ? (
              <TouchableOpacity
                style={[
                  styles.validateButton,
                  !referralCode.trim() && styles.validateButtonDisabled
                ]}
                onPress={handleValidateReferralCode}
                disabled={!referralCode.trim() || validatingCode}
              >
                {validatingCode ? (
                  <ActivityIndicator size="small" color={Colors.white} />
                ) : (
                  <Text style={styles.validateButtonText}>
                    {t('onboarding.verify')}
                  </Text>
                )}
              </TouchableOpacity>
            ) : (
              <View style={styles.validatedIndicator}>
                <IconSymbol name="checkmark.circle.fill" size={24} color={Colors.success} />
              </View>
            )}
          </View>

          {codeError && (
            <Text style={styles.errorText}>{codeError}</Text>
          )}

          {codeValidated && (
            <View style={styles.rewardBanner}>
              <IconSymbol name="gift.fill" size={20} color={Colors.primary} />
              <Text style={styles.rewardText}>
                {t('onboarding.referralReward')}
              </Text>
            </View>
          )}
        </View>

        {/* Payment Notice */}
        {hasPromo ? (
          <View style={styles.noPaymentBanner}>
            <IconSymbol name="checkmark.seal.fill" size={24} color={Colors.success} />
            <Text style={styles.noPaymentText}>
              {t('onboarding.noPaymentToday')}
            </Text>
          </View>
        ) : (
          <View style={styles.paymentNotice}>
            <Text style={styles.paymentNoticeText}>
              {t('onboarding.paymentNotice')}
            </Text>
          </View>
        )}

        {/* Continue Button */}
        <TouchableOpacity
          style={styles.continueButton}
          onPress={handleContinue}
        >
          <Text style={styles.continueButtonText}>
            {hasPromo ? t('onboarding.activate') : t('onboarding.continueToPayment')}
          </Text>
          <IconSymbol name="arrow.right" size={20} color={Colors.white} />
        </TouchableOpacity>

        <View style={styles.bottomSpacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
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
  },
  planCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: Colors.primary,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  planHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.black,
  },
  promoBadge: {
    backgroundColor: Colors.success,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  promoText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 20,
  },
  currency: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  price: {
    fontSize: 48,
    fontWeight: 'bold',
    color: Colors.primary,
    lineHeight: 48,
  },
  pricePeriod: {
    fontSize: 18,
    color: Colors.darkGray,
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 20,
  },
  detailsContainer: {
    gap: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  detailTextContainer: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 2,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  featuresContainer: {
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 16,
    color: Colors.black,
  },
  referralSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 8,
  },
  sectionSubtitle: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 16,
    lineHeight: 20,
  },
  referralInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  referralInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: Colors.white,
    color: Colors.black,
    fontWeight: '600',
  },
  referralInputValid: {
    borderColor: Colors.success,
  },
  referralInputError: {
    borderColor: Colors.error,
  },
  validateButton: {
    backgroundColor: Colors.primary,
    borderRadius: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
    minWidth: 80,
    alignItems: 'center',
  },
  validateButtonDisabled: {
    opacity: 0.5,
  },
  validateButtonText: {
    color: Colors.white,
    fontSize: 14,
    fontWeight: 'bold',
  },
  validatedIndicator: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    fontSize: 14,
    color: Colors.error,
    marginTop: 8,
  },
  rewardBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.lightGray,
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
  },
  rewardText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
    flex: 1,
  },
  noPaymentBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#E8F8ED',
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  noPaymentText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.success,
  },
  paymentNotice: {
    backgroundColor: Colors.lightGray,
    padding: 16,
    borderRadius: 12,
    marginBottom: 24,
  },
  paymentNoticeText: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: 'center',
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
