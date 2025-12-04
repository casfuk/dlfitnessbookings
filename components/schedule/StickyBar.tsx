import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { formatDateDisplay } from '@/utils/dateUtils';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface StickyBarProps {
  selectedDate: Date;
  totalSessions: number;
  totalAvailableSpots: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onFilterPress: () => void;
}

export default function StickyBar({
  selectedDate,
  totalSessions,
  totalAvailableSpots,
  hasActiveFilters,
  onClearFilters,
  onFilterPress,
}: StickyBarProps) {
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <View style={styles.infoContainer}>
        <View style={styles.infoRow}>
          <Text style={styles.dateText}>{formatDateDisplay(selectedDate)}</Text>
          <View style={styles.dotSeparator} />
          <Text style={styles.infoText}>
            {totalSessions} {totalSessions === 1 ? t('schedule.class') : t('schedule.classes')}
          </Text>
          <View style={styles.dotSeparator} />
          <Text style={styles.infoText}>
            {totalAvailableSpots} {t('schedule.spotsAvailable')}
          </Text>
        </View>
      </View>

      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={onFilterPress}
          accessibilityLabel={t('schedule.filters')}
          accessibilityRole="button"
        >
          <IconSymbol
            name={hasActiveFilters ? 'line.3.horizontal.decrease.circle.fill' : 'line.3.horizontal.decrease.circle'}
            size={24}
            color={hasActiveFilters ? Colors.primary : Colors.darkGray}
          />
        </TouchableOpacity>

        {hasActiveFilters && (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={onClearFilters}
            accessibilityLabel={t('schedule.clearFilters')}
            accessibilityRole="button"
          >
            <Text style={styles.clearButtonText}>{t('schedule.clearFilters')}</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  infoContainer: {
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
  },
  infoText: {
    fontSize: 14,
    color: Colors.darkGray,
  },
  dotSeparator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.darkGray,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  filterButton: {
    width: 44, // Minimum touch target
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButton: {
    minHeight: 44, // Minimum touch target
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: Colors.primary,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.white,
  },
});
