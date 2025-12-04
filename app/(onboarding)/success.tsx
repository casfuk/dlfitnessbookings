import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Share,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';

export default function SuccessScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    plan: string;
    price: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    referralCode?: string;
    paymentSuccess?: string;
    skipPayment?: string;
  }>();

  const [userReferralCode, setUserReferralCode] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    initializeSuccess();
  }, []);

  const initializeSuccess = async () => {
    setLoading(true);
    try {
      // TODO: In production, create user pass in Firestore
      // TODO: Generate unique referral code for user
      // For now, mock the referral code
      await new Promise(resolve => setTimeout(resolve, 1000));
      const mockCode = `DL${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      setUserReferralCode(mockCode);
    } catch (error) {
      console.error('Initialize success error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGoToSchedule = () => {
    // Navigate to main app (schedule tab)
    router.replace('/(tabs)/schedule');
  };

  const handleInviteFriend = async () => {
    try {
      const message = t('onboarding.referralInviteMessage', {
        code: userReferralCode,
        name: params.firstName,
      });

      await Share.share({
        message,
        title: t('onboarding.inviteFriend'),
      });
    } catch (error) {
      console.error('Share error:', error);
    }
  };

  const isFreeTrialActivation = params.skipPayment === 'true';
  const planName = params.plan === 'FIT' ? 'FIT Plan' : 'PRO Plan';

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t('onboarding.settingUpAccount')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {/* Success Icon */}
        <View style={styles.iconContainer}>
          <View style={styles.iconCircle}>
            <IconSymbol name="checkmark" size={64} color={Colors.white} />
          </View>
        </View>

        {/* Success Message */}
        <Text style={styles.title}>{t('onboarding.accountReady')}</Text>
        <Text style={styles.subtitle}>
          {isFreeTrialActivation
            ? t('onboarding.freeTrialActive')
            : t('onboarding.paymentSuccessMessage')}
        </Text>

        {/* Plan Summary Card */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <IconSymbol name="star.fill" size={24} color={Colors.primary} />
            <Text style={styles.planTitle}>{t('onboarding.yourPlan')}</Text>
          </View>

          <View style={styles.planDetails}>
            <View style={styles.planRow}>
              <Text style={styles.planLabel}>{t('onboarding.plan')}</Text>
              <Text style={styles.planValue}>{planName}</Text>
            </View>

            <View style={styles.planRow}>
              <Text style={styles.planLabel}>{t('onboarding.price')}</Text>
              <Text style={styles.planValue}>
                {isFreeTrialActivation ? t('common.free') : `€${parseFloat(params.price).toFixed(2)}`}
              </Text>
            </View>

            <View style={styles.planRow}>
              <Text style={styles.planLabel}>{t('onboarding.billingCycle')}</Text>
              <Text style={styles.planValue}>{t('join.renewsEvery')}</Text>
            </View>
          </View>

          <View style={styles.infoBox}>
            <IconSymbol name="info.circle.fill" size={20} color={Colors.primary} />
            <Text style={styles.infoText}>
              {t('onboarding.activationConfirmation')}
            </Text>
          </View>
        </View>

        {/* Referral Code Card */}
        {userReferralCode && (
          <View style={styles.referralCard}>
            <Text style={styles.referralTitle}>{t('onboarding.yourReferralCode')}</Text>
            <View style={styles.referralCodeBox}>
              <Text style={styles.referralCode}>{userReferralCode}</Text>
            </View>
            <Text style={styles.referralSubtitle}>
              {t('onboarding.referralCodeInstructions')}
            </Text>
            <TouchableOpacity
              style={styles.inviteButton}
              onPress={handleInviteFriend}
            >
              <IconSymbol name="square.and.arrow.up" size={20} color={Colors.primary} />
              <Text style={styles.inviteButtonText}>{t('onboarding.inviteFriend')}</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.spacer} />

        {/* Primary CTA */}
        <TouchableOpacity
          style={styles.scheduleButton}
          onPress={handleGoToSchedule}
        >
          <Text style={styles.scheduleButtonText}>{t('onboarding.goToSchedule')}</Text>
          <IconSymbol name="arrow.right" size={20} color={Colors.white} />
        </TouchableOpacity>

        <Text style={styles.welcomeText}>
          {t('onboarding.welcomeMessage', { name: params.firstName })}
        </Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  content: {
    flex: 1,
    padding: 20,
    alignItems: 'center',
  },
  iconContainer: {
    marginTop: 40,
    marginBottom: 24,
  },
  iconCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: Colors.success,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: Colors.success,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 4,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  planCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  planHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  planTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
  },
  planDetails: {
    gap: 12,
    marginBottom: 16,
  },
  planRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planLabel: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  planValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: Colors.lightGray,
    padding: 12,
    borderRadius: 8,
  },
  infoText: {
    fontSize: 13,
    color: Colors.black,
    flex: 1,
    lineHeight: 18,
  },
  referralCard: {
    backgroundColor: '#F0F7FF',
    borderRadius: 16,
    padding: 20,
    width: '100%',
    marginBottom: 16,
    alignItems: 'center',
  },
  referralTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 12,
  },
  referralCodeBox: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 24,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
  },
  referralCode: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.primary,
    letterSpacing: 2,
  },
  referralSubtitle: {
    fontSize: 13,
    color: Colors.darkGray,
    textAlign: 'center',
    marginBottom: 16,
    lineHeight: 18,
  },
  inviteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: Colors.white,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  inviteButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  spacer: {
    flex: 1,
  },
  scheduleButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    width: '100%',
    minHeight: 52,
    marginBottom: 16,
  },
  scheduleButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  welcomeText: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 20,
  },
});
