import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function PayScreen() {
  const { t } = useTranslation();

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.content}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <IconSymbol name="arrow.left" size={24} color={Colors.black} />
          </TouchableOpacity>
          <Text style={styles.title}>{t('onboarding.paymentTitle')}</Text>
        </View>
        <View style={styles.webNotSupported}>
          <IconSymbol name="exclamationmark.triangle.fill" size={48} color="#FFA500" />
          <Text style={styles.webNotSupportedTitle}>Web Not Supported</Text>
          <Text style={styles.webNotSupportedText}>
            Payment is only available on the mobile app. Please download the app on iOS or Android to complete your payment.
          </Text>
        </View>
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
  webNotSupported: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  webNotSupportedTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: Colors.black,
    marginTop: 24,
    marginBottom: 12,
    textAlign: 'center',
  },
  webNotSupportedText: {
    fontSize: 16,
    color: Colors.darkGray,
    textAlign: 'center',
    lineHeight: 24,
  },
});
