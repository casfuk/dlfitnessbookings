import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '@/config/i18n';

interface LanguageSelectorProps {
  style?: any;
}

export default function LanguageSelector({ style }: LanguageSelectorProps) {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language;

  const handleLanguageChange = async (language: string) => {
    await changeLanguage(language);
  };

  return (
    <View style={[styles.container, style]}>
      <TouchableOpacity
        style={[
          styles.button,
          currentLanguage === 'en' && styles.activeButton,
        ]}
        onPress={() => handleLanguageChange('en')}
      >
        <Text
          style={[
            styles.buttonText,
            currentLanguage === 'en' && styles.activeButtonText,
          ]}
        >
          EN
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.button,
          currentLanguage === 'es' && styles.activeButton,
        ]}
        onPress={() => handleLanguageChange('es')}
      >
        <Text
          style={[
            styles.buttonText,
            currentLanguage === 'es' && styles.activeButtonText,
          ]}
        >
          ES
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#F25756',
    backgroundColor: 'transparent',
  },
  activeButton: {
    backgroundColor: '#F25756',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#F25756',
  },
  activeButtonText: {
    color: '#FFFFFF',
  },
});
