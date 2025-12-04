import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { useStripe } from '@stripe/stripe-react-native';
import { Colors } from '@/constants/colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';

export default function PayScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const params = useLocalSearchParams<{
    plan: string;
    price: string;
    stripePriceId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    referralCode?: string;
  }>();

  const { initPaymentSheet, presentPaymentSheet } = useStripe();
  const [loading, setLoading] = useState(false);
  const [paymentReady, setPaymentReady] = useState(false);

  useEffect(() => {
    initializePayment();
  }, []);

  const initializePayment = async () => {
    setLoading(true);

    try {
      // TODO: Call Cloud Function to create Stripe Checkout Session
      // For now, mock the response
      const response = await createCheckoutSession({
        priceId: params.stripePriceId,
        planType: params.plan,
        userId: user?.uid || '',
        email: params.email,
        phone: params.phone,
        referralCode: params.referralCode || '',
      });

      // Initialize Payment Sheet
      const { error: initError } = await initPaymentSheet({
        merchantDisplayName: 'DL Fitness',
        customerId: response.customerId,
        customerEphemeralKeySecret: response.ephemeralKey,
        paymentIntentClientSecret: response.paymentIntentClientSecret,
        defaultBillingDetails: {
          name: `${params.firstName} ${params.lastName}`,
          email: params.email,
          phone: params.phone,
        },
        applePay: {
          merchantCountryCode: 'ES',
        },
        googlePay: {
          merchantCountryCode: 'ES',
          testEnv: __DEV__,
        },
        returnURL: 'dlfitnessbookings://onboarding/success',
      });

      if (initError) {
        console.error('Payment sheet init error:', initError);
        Alert.alert(t('common.error'), initError.message);
        return;
      }

      setPaymentReady(true);
    } catch (error: any) {
      console.error('Initialize payment error:', error);
      Alert.alert(
        t('common.error'),
        error.message || t('onboarding.paymentInitError')
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePayNow = async () => {
    if (!paymentReady) return;

    setLoading(true);

    try {
      const { error: presentError } = await presentPaymentSheet();

      if (presentError) {
        if (presentError.code === 'Canceled') {
          // User cancelled
          return;
        }
        throw new Error(presentError.message);
      }

      // Payment successful
      router.push({
        pathname: '/(onboarding)/success',
        params: {
          ...params,
          paymentSuccess: 'true',
        }
      });
    } catch (error: any) {
      console.error('Payment error:', error);
      Alert.alert(
        t('common.error'),
        error.message || t('onboarding.paymentError')
      );
    } finally {
      setLoading(false);
    }
  };

  // Mock function - replace with actual Cloud Function call
  const createCheckoutSession = async (data: any) => {
    // TODO: Replace with actual Firebase Cloud Function call
    // const createSession = httpsCallable(functions, 'createCheckoutSession');
    // const result = await createSession(data);
    // return result.data;

    // Mock response for development
    await new Promise(resolve => setTimeout(resolve, 1500));
    return {
      customerId: 'cus_mock',
      ephemeralKey: 'ek_mock',
      paymentIntentClientSecret: 'pi_mock_secret',
    };
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="arrow.left" size={24} color={Colors.black} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('onboarding.paymentTitle')}</Text>
          <Text style={styles.subtitle}>{t('onboarding.paymentSubtitle')}</Text>
        </View>

        {/* Plan Summary */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('onboarding.plan')}</Text>
            <Text style={styles.summaryValue}>{params.plan} Plan</Text>
          </View>

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>{t('onboarding.billingCycle')}</Text>
            <Text style={styles.summaryValue}>{t('join.renewsEvery')}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>{t('onboarding.totalToday')}</Text>
            <Text style={styles.totalValue}>€{parseFloat(params.price).toFixed(2)}</Text>
          </View>

          <Text style={styles.vatText}>
            {t('onboarding.vatIncluded')}
          </Text>
        </View>

        {/* Payment Info */}
        <View style={styles.infoCard}>
          <IconSymbol name="lock.shield.fill" size={24} color={Colors.primary} />
          <Text style={styles.infoText}>
            {t('onboarding.securePayment')}
          </Text>
        </View>

        {/* Features Reminder */}
        <View style={styles.featuresCard}>
          <Text style={styles.featuresTitle}>{t('onboarding.whatsIncluded')}</Text>
          <View style={styles.featuresList}>
            <View style={styles.featureRow}>
              <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
              <Text style={styles.featureText}>{t('onboarding.instantAccess')}</Text>
            </View>
            <View style={styles.featureRow}>
              <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
              <Text style={styles.featureText}>{t('join.cancelAnytime')}</Text>
            </View>
            <View style={styles.featureRow}>
              <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
              <Text style={styles.featureText}>{t('onboarding.noHiddenFees')}</Text>
            </View>
          </View>
        </View>

        <View style={styles.spacer} />

        {/* Pay Button */}
        <TouchableOpacity
          style={[
            styles.payButton,
            (!paymentReady || loading) && styles.payButtonDisabled
          ]}
          onPress={handlePayNow}
          disabled={!paymentReady || loading}
        >
          {loading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <>
              <IconSymbol name="creditcard.fill" size={20} color={Colors.white} />
              <Text style={styles.payButtonText}>
                {t('onboarding.payNow')} €{parseFloat(params.price).toFixed(2)}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.termsText}>
          {t('onboarding.paymentTerms')}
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
  content: {
    flex: 1,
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
  summaryCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  summaryLabel: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 16,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
  },
  totalValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  vatText: {
    fontSize: 12,
    color: Colors.darkGray,
    marginTop: 8,
    textAlign: 'right',
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#F0F7FF',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.black,
    flex: 1,
  },
  featuresCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
    marginBottom: 16,
  },
  featuresTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 16,
  },
  featuresList: {
    gap: 12,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  featureText: {
    fontSize: 14,
    color: Colors.black,
  },
  spacer: {
    flex: 1,
  },
  payButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    minHeight: 52,
    marginBottom: 12,
  },
  payButtonDisabled: {
    opacity: 0.5,
  },
  payButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  termsText: {
    fontSize: 12,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 18,
  },
});
