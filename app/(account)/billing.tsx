import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { format } from 'date-fns';
import { Colors } from '@/constants/colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useAuth } from '@/contexts/AuthContext';

export default function BillingScreen() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [portalLoading, setPortalLoading] = useState(false);
  const [userPass, setUserPass] = useState<any>(null);

  useEffect(() => {
    fetchUserPass();
  }, []);

  const fetchUserPass = async () => {
    setLoading(true);
    try {
      // TODO: Replace with actual Firestore query
      // const pass = await getUserActivePass(user?.uid);

      // Mock data for development
      await new Promise(resolve => setTimeout(resolve, 800));
      setUserPass({
        type: 'PRO',
        status: 'active',
        creditsTotal: 12,
        creditsRemaining: 8,
        validFrom: new Date(),
        validUntil: new Date(Date.now() + 28 * 24 * 60 * 60 * 1000),
        price: 79.99,
        stripeSubscriptionId: 'sub_mock123',
      });
    } catch (error) {
      console.error('Fetch user pass error:', error);
      Alert.alert(t('common.error'), t('billing.loadError'));
    } finally {
      setLoading(false);
    }
  };

  const handleManageSubscription = async () => {
    if (!userPass?.stripeSubscriptionId) {
      Alert.alert(t('common.error'), t('billing.noSubscription'));
      return;
    }

    setPortalLoading(true);
    try {
      // TODO: Replace with actual Cloud Function call
      // const createPortalSession = httpsCallable(functions, 'createCustomerPortalSession');
      // const result = await createPortalSession({ returnUrl: 'dlfitnessbookings://account/billing' });
      // await Linking.openURL(result.data.url);

      // Mock for development
      await new Promise(resolve => setTimeout(resolve, 1000));
      Alert.alert(
        t('billing.portalTitle'),
        t('billing.portalMockMessage'),
        [{ text: t('common.ok') }]
      );
    } catch (error: any) {
      console.error('Customer portal error:', error);
      Alert.alert(t('common.error'), error.message || t('billing.portalError'));
    } finally {
      setPortalLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return Colors.success;
      case 'paused': return Colors.warning;
      case 'cancelled': return Colors.error;
      case 'expired': return Colors.darkGray;
      default: return Colors.darkGray;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'active': return t('billing.statusActive');
      case 'paused': return t('billing.statusPaused');
      case 'cancelled': return t('billing.statusCancelled');
      case 'expired': return t('billing.statusExpired');
      default: return status;
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={Colors.primary} />
          <Text style={styles.loadingText}>{t('common.loading')}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!userPass) {
    return (
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        <View style={styles.content}>
          <View style={styles.emptyState}>
            <IconSymbol name="creditcard" size={64} color={Colors.darkGray} />
            <Text style={styles.emptyTitle}>{t('billing.noActivePlan')}</Text>
            <Text style={styles.emptySubtitle}>{t('billing.noActivePlanDescription')}</Text>
            <TouchableOpacity
              style={styles.primaryButton}
              onPress={() => router.push('/(onboarding)/join')}
            >
              <Text style={styles.primaryButtonText}>{t('billing.joinNow')}</Text>
              <IconSymbol name="arrow.right" size={20} color={Colors.white} />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  const planName = userPass.type === 'FIT' ? 'FIT Plan' : 'PRO Plan';
  const creditsUsed = userPass.creditsTotal - userPass.creditsRemaining;
  const creditsProgress = (creditsUsed / userPass.creditsTotal) * 100;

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
          <Text style={styles.title}>{t('billing.title')}</Text>
        </View>

        {/* Current Plan Card */}
        <View style={styles.planCard}>
          <View style={styles.planHeader}>
            <View style={styles.planTitleRow}>
              <Text style={styles.planName}>{planName}</Text>
              <View style={[styles.statusBadge, { backgroundColor: getStatusColor(userPass.status) }]}>
                <Text style={styles.statusText}>{getStatusLabel(userPass.status)}</Text>
              </View>
            </View>
          </View>

          <View style={styles.priceRow}>
            <Text style={styles.currency}>€</Text>
            <Text style={styles.price}>{userPass.price.toFixed(0)}</Text>
            <Text style={styles.pricePeriod}>/{t('join.perMonth')}</Text>
          </View>

          <View style={styles.divider} />

          {/* Credits Progress */}
          <View style={styles.creditsSection}>
            <View style={styles.creditsHeader}>
              <Text style={styles.sectionLabel}>{t('billing.sessionsRemaining')}</Text>
              <Text style={styles.creditsText}>
                {userPass.creditsRemaining} / {userPass.creditsTotal}
              </Text>
            </View>
            <View style={styles.progressBar}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${creditsProgress}%`,
                    backgroundColor: creditsProgress >= 70 ? Colors.error : Colors.primary,
                  }
                ]}
              />
            </View>
          </View>

          <View style={styles.divider} />

          {/* Renewal Date */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <IconSymbol name="calendar" size={20} color={Colors.darkGray} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('billing.renewalDate')}</Text>
              <Text style={styles.detailValue}>
                {format(userPass.validUntil, 'MMM d, yyyy')}
              </Text>
            </View>
          </View>

          {/* Cycle Dates */}
          <View style={styles.detailRow}>
            <View style={styles.detailIcon}>
              <IconSymbol name="arrow.clockwise" size={20} color={Colors.darkGray} />
            </View>
            <View style={styles.detailContent}>
              <Text style={styles.detailLabel}>{t('billing.currentCycle')}</Text>
              <Text style={styles.detailValue}>
                {format(userPass.validFrom, 'MMM d')} - {format(userPass.validUntil, 'MMM d, yyyy')}
              </Text>
            </View>
          </View>
        </View>

        {/* Manage Subscription Button */}
        <TouchableOpacity
          style={styles.manageButton}
          onPress={handleManageSubscription}
          disabled={portalLoading}
        >
          {portalLoading ? (
            <ActivityIndicator size="small" color={Colors.primary} />
          ) : (
            <>
              <IconSymbol name="creditcard.fill" size={20} color={Colors.primary} />
              <Text style={styles.manageButtonText}>{t('billing.manageSubscription')}</Text>
              <IconSymbol name="arrow.right" size={16} color={Colors.primary} />
            </>
          )}
        </TouchableOpacity>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <IconSymbol name="info.circle" size={20} color={Colors.darkGray} />
          <Text style={styles.infoText}>{t('billing.manageInfo')}</Text>
        </View>

        {/* Features List */}
        <View style={styles.featuresCard}>
          <Text style={styles.featuresTitle}>{t('billing.planIncludes')}</Text>
          <View style={styles.featuresList}>
            <View style={styles.featureRow}>
              <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
              <Text style={styles.featureText}>
                {userPass.creditsTotal} {t('billing.classesPerCycle')}
              </Text>
            </View>
            <View style={styles.featureRow}>
              <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
              <Text style={styles.featureText}>{t('join.cancelAnytime')}</Text>
            </View>
            <View style={styles.featureRow}>
              <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
              <Text style={styles.featureText}>{t('billing.allClassTypes')}</Text>
            </View>
            {userPass.type === 'PRO' && (
              <View style={styles.featureRow}>
                <IconSymbol name="checkmark.circle.fill" size={18} color={Colors.success} />
                <Text style={styles.featureText}>{t('billing.priorityBooking')}</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>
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
    padding: 20,
    paddingBottom: 40,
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
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  planHeader: {
    marginBottom: 12,
  },
  planTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.black,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  statusText: {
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
    fontSize: 20,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  price: {
    fontSize: 40,
    fontWeight: 'bold',
    color: Colors.primary,
    lineHeight: 40,
  },
  pricePeriod: {
    fontSize: 16,
    color: Colors.darkGray,
    marginLeft: 4,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginVertical: 20,
  },
  creditsSection: {
    gap: 12,
  },
  creditsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.darkGray,
  },
  creditsText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
  },
  progressBar: {
    height: 8,
    backgroundColor: Colors.lightGray,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 16,
  },
  detailIcon: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  detailContent: {
    flex: 1,
  },
  detailLabel: {
    fontSize: 14,
    color: Colors.darkGray,
    marginBottom: 4,
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  manageButton: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginBottom: 16,
    borderWidth: 2,
    borderColor: Colors.primary,
    minHeight: 52,
  },
  manageButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.primary,
  },
  infoCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    backgroundColor: Colors.lightGray,
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  infoText: {
    fontSize: 13,
    color: Colors.black,
    flex: 1,
    lineHeight: 18,
  },
  featuresCard: {
    backgroundColor: Colors.white,
    borderRadius: 12,
    padding: 20,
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
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.black,
    marginTop: 24,
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 16,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  primaryButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 52,
  },
  primaryButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
});
