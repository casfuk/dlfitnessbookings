import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import * as Localization from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

import en from '../locales/en.json';
import es from '../locales/es.json';

const LANGUAGE_KEY = '@app_language';

// Get device language
const getDeviceLanguage = () => {
  try {
    const locale = Localization.getLocales()[0];
    return locale.languageCode === 'es' ? 'es' : 'en';
  } catch {
    return 'en';
  }
};

// Storage wrapper for cross-platform compatibility
const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        return localStorage.getItem(key);
      }
      return null;
    }
    return AsyncStorage.getItem(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === 'web') {
      if (typeof window !== 'undefined') {
        localStorage.setItem(key, value);
      }
      return;
    }
    return AsyncStorage.setItem(key, value);
  },
};

// Initialize i18n synchronously first, then update from storage
i18n
  .use(initReactI18next)
  .init({
    compatibilityJSON: 'v3',
    resources: {
      en: { translation: en },
      es: { translation: es },
    },
    lng: getDeviceLanguage(),
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

// Load saved language preference asynchronously
if (typeof window !== 'undefined' || Platform.OS !== 'web') {
  storage.getItem(LANGUAGE_KEY).then((savedLanguage) => {
    if (savedLanguage && (savedLanguage === 'en' || savedLanguage === 'es')) {
      i18n.changeLanguage(savedLanguage);
    }
  });
}

// Save language preference
export const saveLanguage = async (language: string) => {
  await storage.setItem(LANGUAGE_KEY, language);
};

// Change language
export const changeLanguage = async (language: string) => {
  await i18n.changeLanguage(language);
  await saveLanguage(language);
};

export default i18n;
