import React, { useState } from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { ScheduleFilters, TimeRange } from '@/types';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface FilterModalProps {
  visible: boolean;
  onClose: () => void;
  filters: ScheduleFilters;
  onApplyFilters: (filters: ScheduleFilters) => void;
  availableLocations: string[];
  availableCoaches: string[];
  availableClassTypes: string[];
  availableIntensities: string[];
}

export default function FilterModal({
  visible,
  onClose,
  filters,
  onApplyFilters,
  availableLocations,
  availableCoaches,
  availableClassTypes,
  availableIntensities,
}: FilterModalProps) {
  const { t } = useTranslation();
  const [localFilters, setLocalFilters] = useState<ScheduleFilters>(filters);

  const timeRangeOptions: TimeRange[] = ['morning', 'afternoon', 'evening'];

  const toggleArrayItem = <T,>(array: T[], item: T): T[] => {
    return array.includes(item)
      ? array.filter((i) => i !== item)
      : [...array, item];
  };

  const handleApply = () => {
    onApplyFilters(localFilters);
    onClose();
  };

  const handleReset = () => {
    const resetFilters: ScheduleFilters = {
      locations: [],
      coaches: [],
      classTypes: [],
      timeRanges: [],
      showOnlyAvailable: false,
      intensities: [],
    };
    setLocalFilters(resetFilters);
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeButton}
            accessibilityLabel={t('common.cancel')}
            accessibilityRole="button"
          >
            <IconSymbol name="xmark" size={24} color={Colors.black} />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>{t('schedule.filters')}</Text>

          <TouchableOpacity
            onPress={handleReset}
            style={styles.resetButton}
            accessibilityLabel={t('schedule.reset')}
            accessibilityRole="button"
          >
            <Text style={styles.resetButtonText}>{t('schedule.reset')}</Text>
          </TouchableOpacity>
        </View>

        {/* Filters Content */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Show Only Available Toggle */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('schedule.availability')}</Text>
            <TouchableOpacity
              style={styles.toggleRow}
              onPress={() =>
                setLocalFilters({
                  ...localFilters,
                  showOnlyAvailable: !localFilters.showOnlyAvailable,
                })
              }
              accessibilityRole="switch"
              accessibilityState={{ checked: localFilters.showOnlyAvailable }}
            >
              <Text style={styles.toggleLabel}>{t('schedule.showOnlyAvailable')}</Text>
              <View
                style={[
                  styles.toggle,
                  localFilters.showOnlyAvailable && styles.toggleActive,
                ]}
              >
                <View
                  style={[
                    styles.toggleThumb,
                    localFilters.showOnlyAvailable && styles.toggleThumbActive,
                  ]}
                />
              </View>
            </TouchableOpacity>
          </View>

          {/* Time Ranges */}
          {timeRangeOptions.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('schedule.timeOfDay')}</Text>
              <View style={styles.chipContainer}>
                {timeRangeOptions.map((range) => {
                  const isSelected = localFilters.timeRanges.includes(range);
                  return (
                    <TouchableOpacity
                      key={range}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          timeRanges: toggleArrayItem(localFilters.timeRanges, range),
                        })
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {t(`schedule.${range}`)}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Locations */}
          {availableLocations.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('schedule.location')}</Text>
              <View style={styles.chipContainer}>
                {availableLocations.map((location) => {
                  const isSelected = localFilters.locations.includes(location);
                  return (
                    <TouchableOpacity
                      key={location}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          locations: toggleArrayItem(localFilters.locations, location),
                        })
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {location}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Coaches */}
          {availableCoaches.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('schedule.coach')}</Text>
              <View style={styles.chipContainer}>
                {availableCoaches.map((coach) => {
                  const isSelected = localFilters.coaches.includes(coach);
                  return (
                    <TouchableOpacity
                      key={coach}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          coaches: toggleArrayItem(localFilters.coaches, coach),
                        })
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {coach}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Class Types */}
          {availableClassTypes.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('schedule.classType')}</Text>
              <View style={styles.chipContainer}>
                {availableClassTypes.map((classType) => {
                  const isSelected = localFilters.classTypes.includes(classType);
                  return (
                    <TouchableOpacity
                      key={classType}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          classTypes: toggleArrayItem(localFilters.classTypes, classType),
                        })
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {classType}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          {/* Intensities */}
          {availableIntensities.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>{t('schedule.intensity')}</Text>
              <View style={styles.chipContainer}>
                {availableIntensities.map((intensity) => {
                  const isSelected = localFilters.intensities.includes(intensity);
                  return (
                    <TouchableOpacity
                      key={intensity}
                      style={[styles.chip, isSelected && styles.chipSelected]}
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          intensities: toggleArrayItem(localFilters.intensities, intensity),
                        })
                      }
                      accessibilityRole="button"
                      accessibilityState={{ selected: isSelected }}
                    >
                      <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                        {intensity}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}
        </ScrollView>

        {/* Apply Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.applyButton}
            onPress={handleApply}
            accessibilityLabel={t('schedule.applyFilters')}
            accessibilityRole="button"
          >
            <Text style={styles.applyButtonText}>{t('schedule.applyFilters')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.white,
  },
  closeButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
  },
  resetButton: {
    minHeight: 44,
    paddingHorizontal: 12,
    justifyContent: 'center',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    minHeight: 44,
  },
  toggleLabel: {
    fontSize: 16,
    color: Colors.black,
  },
  toggle: {
    width: 52,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.lightGray,
    padding: 2,
    justifyContent: 'center',
  },
  toggleActive: {
    backgroundColor: Colors.primary,
  },
  toggleThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.white,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  toggleThumbActive: {
    alignSelf: 'flex-end',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 44, // Minimum touch target
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: Colors.lightGray,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipSelected: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  chipText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.darkGray,
  },
  chipTextSelected: {
    color: Colors.white,
  },
  footer: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  applyButton: {
    minHeight: 48,
    backgroundColor: Colors.primary,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  applyButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.white,
  },
});
