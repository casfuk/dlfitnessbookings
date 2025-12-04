import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { MembershipType } from '@/types';

interface PlanOption {
  type: MembershipType;
  name: string;
  price: number;
  sessions: number;
  features: string[];
  popular: boolean;
  stripePriceId: string;
}

const PLANS: PlanOption[] = [
  {
    type: 'FIT',
    name: 'FIT Plan',
    price: 59.99,
    sessions: 8,
    stripePriceId: 'price_fit_monthly', // Replace with actual Stripe price ID
    features: [
      '8 classes per 4 weeks',
      'Flexible scheduling',
      'Cancel anytime',
      'All class types included',
      'Book up to 7 days ahead'
    ],
    popular: false
  },
  {
    type: 'PRO',
    name: 'PRO Plan',
    price: 79.99,
    sessions: 12,
    stripePriceId: 'price_pro_monthly', // Replace with actual Stripe price ID
    features: [
      '12 classes per 4 weeks',
      'Priority booking',
      'Flexible scheduling',
      'Cancel anytime',
      'All class types included',
      '1 guest pass per month',
      'Book up to 14 days ahead'
    ],
    popular: true
  }
];

export default function JoinScreen() {
  const { t } = useTranslation();

  const handleSelectPlan = (plan: PlanOption) => {
    router.push({
      pathname: '/(onboarding)/details',
      params: {
        plan: plan.type,
        price: plan.price.toString(),
        stripePriceId: plan.stripePriceId
      }
    });
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>{t('join.choosePlan')}</Text>
          <Text style={styles.subtitle}>
            {t('join.startJourney')}
          </Text>
        </View>

        {/* Plan Cards */}
        {PLANS.map((plan) => (
          <View
            key={plan.type}
            style={[
              styles.planCard,
              plan.popular && styles.planCardPopular
            ]}
          >
            {plan.popular && (
              <View style={styles.popularBadge}>
                <Text style={styles.popularText}>{t('join.mostPopular')}</Text>
              </View>
            )}

            <View style={styles.planHeader}>
              <Text style={styles.planName}>{plan.name}</Text>
              <View style={styles.priceRow}>
                <Text style={styles.currency}>€</Text>
                <Text style={styles.price}>{plan.price.toFixed(0)}</Text>
                <Text style={styles.pricePeriod}>/{t('join.perMonth')}</Text>
              </View>
            </View>

            <View style={styles.sessionsRow}>
              <IconSymbol name="calendar" size={20} color={Colors.primary} />
              <Text style={styles.sessionsText}>
                {plan.sessions} {t('join.sessions')}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.featuresContainer}>
              <Text style={styles.featuresTitle}>{t('join.whatsIncluded')}</Text>
              {plan.features.map((feature, index) => (
                <View key={index} style={styles.featureRow}>
                  <IconSymbol
                    name="checkmark.circle.fill"
                    size={20}
                    color={Colors.success}
                  />
                  <Text style={styles.featureText}>{feature}</Text>
                </View>
              ))}
            </View>

            <TouchableOpacity
              style={[
                styles.startButton,
                plan.popular && styles.startButtonPopular
              ]}
              onPress={() => handleSelectPlan(plan)}
              accessibilityRole="button"
              accessibilityLabel={`${t('join.startNow')} ${plan.name}`}
            >
              <Text style={styles.startButtonText}>{t('join.startNow')}</Text>
              <IconSymbol name="arrow.right" size={20} color={Colors.white} />
            </TouchableOpacity>

            <Text style={styles.renewalText}>
              {t('join.renewsEvery')} • {t('join.cancelAnytime')}
            </Text>
          </View>
        ))}

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.termsText}>
            {t('join.termsAgreement')}
          </Text>

          <TouchableOpacity
            style={styles.linkButton}
            onPress={() => router.back()}
          >
            <IconSymbol name="arrow.left" size={16} color={Colors.primary} />
            <Text style={styles.linkText}>{t('common.cancel')}</Text>
          </TouchableOpacity>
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
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: Colors.darkGray,
    lineHeight: 24,
  },
  planCard: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: 24,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  planCardPopular: {
    borderColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOpacity: 0.15,
  },
  popularBadge: {
    position: 'absolute',
    top: -12,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 12,
  },
  popularText: {
    color: Colors.white,
    fontSize: 12,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  planHeader: {
    marginBottom: 16,
  },
  planName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 8,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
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
  sessionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  sessionsText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.border,
    marginBottom: 20,
  },
  featuresContainer: {
    marginBottom: 24,
  },
  featuresTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.darkGray,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  featureText: {
    fontSize: 16,
    color: Colors.black,
    flex: 1,
  },
  startButton: {
    backgroundColor: Colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 12,
    minHeight: 52,
  },
  startButtonPopular: {
    backgroundColor: Colors.primary,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.white,
  },
  renewalText: {
    fontSize: 14,
    color: Colors.darkGray,
    textAlign: 'center',
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
    gap: 16,
  },
  termsText: {
    fontSize: 12,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 18,
  },
  linkButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  linkText: {
    fontSize: 16,
    color: Colors.primary,
    fontWeight: '600',
  },
});
