import React from 'react';
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { Colors } from '@/constants/colors';
import { FitnessClass, UserClassState, BookingAction } from '@/types';
import {
  calculateCapacity,
  getCapacityColor,
  getCapacityBackgroundColor,
  getCapacityBadgeLabel,
} from '@/utils/capacityUtils';
import { formatFullDate, formatTime24h, canCancelFree, combineDateTime } from '@/utils/dateUtils';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface SessionDetailSheetProps {
  visible: boolean;
  onClose: () => void;
  fitnessClass: FitnessClass | null;
  userState: UserClassState;
  onActionPress: (action: BookingAction) => void;
  loading?: boolean;
}

export default function SessionDetailSheet({
  visible,
  onClose,
  fitnessClass,
  userState,
  onActionPress,
  loading = false,
}: SessionDetailSheetProps) {
  const { t } = useTranslation();

  if (!fitnessClass) return null;

  const capacityInfo = calculateCapacity(fitnessClass);
  const action = determineBookingAction(fitnessClass, userState);
  const buttonConfig = getButtonConfig(action, t);
  const classStartTime = combineDateTime(fitnessClass.date, fitnessClass.startTime);
  const isFreeCancellation = canCancelFree(classStartTime);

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

          <Text style={styles.headerTitle}>{t('schedule.classDetails')}</Text>

          <View style={styles.closeButtonPlaceholder} />
        </View>

        {/* Content */}
        <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
          {/* Class Name & Intensity */}
          <View style={styles.titleSection}>
            <Text style={styles.className}>{fitnessClass.name}</Text>
            {fitnessClass.intensity && (
              <View style={styles.intensityBadge}>
                <IconSymbol name="bolt.fill" size={16} color={Colors.primary} />
                <Text style={styles.intensityText}>{fitnessClass.intensity}</Text>
              </View>
            )}
          </View>

          {/* Date & Time */}
          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <IconSymbol name="calendar" size={20} color={Colors.darkGray} />
              <Text style={styles.infoLabel}>{t('schedule.date')}:</Text>
              <Text style={styles.infoValue}>{formatFullDate(fitnessClass.date)}</Text>
            </View>

            <View style={styles.infoRow}>
              <IconSymbol name="clock" size={20} color={Colors.darkGray} />
              <Text style={styles.infoLabel}>{t('schedule.time')}:</Text>
              <Text style={styles.infoValue}>
                {formatTime24h(fitnessClass.startTime)} – {formatTime24h(fitnessClass.endTime)} ({fitnessClass.duration} min)
              </Text>
            </View>

            <View style={styles.infoRow}>
              <IconSymbol name="person.fill" size={20} color={Colors.darkGray} />
              <Text style={styles.infoLabel}>{t('schedule.coach')}:</Text>
              <Text style={styles.infoValue}>{fitnessClass.instructor}</Text>
            </View>

            <View style={styles.infoRow}>
              <IconSymbol name="location.fill" size={20} color={Colors.darkGray} />
              <Text style={styles.infoLabel}>{t('schedule.location')}:</Text>
              <Text style={styles.infoValue}>{fitnessClass.location}</Text>
            </View>

            <View style={styles.infoRow}>
              <IconSymbol name="creditcard.fill" size={20} color={Colors.darkGray} />
              <Text style={styles.infoLabel}>{t('schedule.credits')}:</Text>
              <Text style={styles.infoValue}>{fitnessClass.creditsRequired}</Text>
            </View>
          </View>

          {/* Capacity */}
          <View style={styles.capacitySection}>
            <Text style={styles.sectionTitle}>{t('schedule.capacity')}</Text>
            <View style={styles.capacityRow}>
              <View
                style={[
                  styles.capacityBadgeLarge,
                  { backgroundColor: getCapacityBackgroundColor(capacityInfo.badgeColor) },
                ]}
              >
                <Text
                  style={[
                    styles.capacityTextLarge,
                    { color: getCapacityColor(capacityInfo.badgeColor) },
                  ]}
                >
                  {getCapacityBadgeLabel(capacityInfo)}
                </Text>
              </View>
              <Text style={styles.capacityDetail}>
                {capacityInfo.spotsLeft} {t('schedule.spotsLeft')} of {capacityInfo.capacity}
              </Text>
            </View>
          </View>

          {/* Description */}
          {fitnessClass.description && (
            <View style={styles.descriptionSection}>
              <Text style={styles.sectionTitle}>{t('schedule.description')}</Text>
              <Text style={styles.descriptionText}>{fitnessClass.description}</Text>
            </View>
          )}

          {/* Booking Rules */}
          <View style={styles.rulesSection}>
            <Text style={styles.sectionTitle}>{t('schedule.bookingRules')}</Text>
            <View style={styles.ruleItem}>
              <IconSymbol name="checkmark.circle" size={16} color={Colors.success} />
              <Text style={styles.ruleText}>{t('schedule.freeCancellation')}</Text>
            </View>
            <View style={styles.ruleItem}>
              <IconSymbol name="xmark.circle" size={16} color={Colors.error} />
              <Text style={styles.ruleText}>{t('schedule.lateCancellationWarning')}</Text>
            </View>
            <View style={styles.ruleItem}>
              <IconSymbol name="clock" size={16} color={Colors.darkGray} />
              <Text style={styles.ruleText}>{t('schedule.checkInWindow')}</Text>
            </View>
            {fitnessClass.requiresPass && (
              <View style={styles.ruleItem}>
                <IconSymbol name="tag.fill" size={16} color={Colors.primary} />
                <Text style={styles.ruleText}>{t('schedule.passRequiredInfo')}</Text>
              </View>
            )}
          </View>

          {/* Current Status */}
          {userState.hasBooking && (
            <View style={styles.statusSection}>
              <View style={styles.statusBadge}>
                <IconSymbol name="checkmark.circle.fill" size={20} color={Colors.success} />
                <Text style={styles.statusText}>{t('schedule.youAreBooked')}</Text>
              </View>
              {!isFreeCancellation && (
                <Text style={styles.warningText}>{t('schedule.lateCancelWarning')}</Text>
              )}
            </View>
          )}

          {userState.isOnWaitlist && (
            <View style={styles.statusSection}>
              <View style={styles.statusBadge}>
                <IconSymbol name="clock.fill" size={20} color={Colors.primary} />
                <Text style={styles.statusText}>
                  {t('schedule.onWaitlistPosition', { position: userState.waitlistPosition })}
                </Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Action Button */}
        <View style={styles.footer}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              { backgroundColor: buttonConfig.backgroundColor },
              loading && styles.actionButtonDisabled,
            ]}
            onPress={() => onActionPress(action)}
            disabled={loading || action === 'full' || action === 'closed'}
            accessibilityLabel={buttonConfig.label}
            accessibilityRole="button"
          >
            {loading ? (
              <ActivityIndicator size="small" color={Colors.white} />
            ) : (
              <>
                {buttonConfig.icon && (
                  <IconSymbol
                    name={buttonConfig.icon as any}
                    size={20}
                    color={buttonConfig.textColor}
                    style={styles.buttonIcon}
                  />
                )}
                <Text style={[styles.actionButtonText, { color: buttonConfig.textColor }]}>
                  {buttonConfig.label}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

function determineBookingAction(
  fitnessClass: FitnessClass,
  userState: UserClassState
): BookingAction {
  if (fitnessClass.isClosed) return 'closed';
  if (userState.canCheckIn) return 'check-in';
  if (userState.hasBooking) return 'booked';
  if (userState.isOnWaitlist) return 'on-waitlist';

  const isFull = fitnessClass.bookedCount >= fitnessClass.capacity;
  if (isFull) return 'join-waitlist';

  return 'book';
}

function getButtonConfig(action: BookingAction, t: any) {
  const configs: Record<
    BookingAction,
    { label: string; backgroundColor: string; textColor: string; icon?: string }
  > = {
    book: {
      label: t('schedule.bookClass'),
      backgroundColor: Colors.primary,
      textColor: Colors.white,
      icon: undefined,
    },
    booked: {
      label: t('schedule.cancelBooking'),
      backgroundColor: Colors.error,
      textColor: Colors.white,
      icon: 'xmark.circle',
    },
    cancel: {
      label: t('schedule.cancel'),
      backgroundColor: Colors.error,
      textColor: Colors.white,
      icon: undefined,
    },
    'join-waitlist': {
      label: t('schedule.joinWaitlist'),
      backgroundColor: Colors.darkGray,
      textColor: Colors.white,
      icon: 'clock',
    },
    'on-waitlist': {
      label: t('schedule.leaveWaitlist'),
      backgroundColor: Colors.error,
      textColor: Colors.white,
      icon: 'xmark.circle',
    },
    full: {
      label: t('schedule.full'),
      backgroundColor: Colors.lightGray,
      textColor: Colors.darkGray,
      icon: undefined,
    },
    'check-in': {
      label: t('schedule.checkIn'),
      backgroundColor: Colors.primary,
      textColor: Colors.white,
      icon: 'qrcode',
    },
    closed: {
      label: t('schedule.closed'),
      backgroundColor: Colors.lightGray,
      textColor: Colors.darkGray,
      icon: undefined,
    },
  };

  return configs[action];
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
  closeButtonPlaceholder: {
    width: 44,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
  },
  scrollView: {
    flex: 1,
  },
  titleSection: {
    padding: 20,
    backgroundColor: Colors.white,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  className: {
    fontSize: 28,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 12,
  },
  intensityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  intensityText: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.primary,
  },
  infoSection: {
    padding: 20,
    backgroundColor: Colors.white,
    gap: 16,
    marginTop: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.darkGray,
    minWidth: 80,
  },
  infoValue: {
    fontSize: 16,
    color: Colors.black,
    flex: 1,
  },
  capacitySection: {
    padding: 20,
    backgroundColor: Colors.white,
    marginTop: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: Colors.black,
    marginBottom: 12,
  },
  capacityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  capacityBadgeLarge: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 16,
  },
  capacityTextLarge: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  capacityDetail: {
    fontSize: 16,
    color: Colors.darkGray,
  },
  descriptionSection: {
    padding: 20,
    backgroundColor: Colors.white,
    marginTop: 8,
  },
  descriptionText: {
    fontSize: 16,
    color: Colors.text,
    lineHeight: 24,
  },
  rulesSection: {
    padding: 20,
    backgroundColor: Colors.white,
    marginTop: 8,
    gap: 12,
  },
  ruleItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  ruleText: {
    fontSize: 14,
    color: Colors.darkGray,
    flex: 1,
    lineHeight: 20,
  },
  statusSection: {
    padding: 20,
    backgroundColor: Colors.white,
    marginTop: 8,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.lightGray,
    padding: 16,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.black,
  },
  warningText: {
    fontSize: 14,
    color: Colors.error,
    marginTop: 12,
    fontStyle: 'italic',
  },
  footer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: Colors.white,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  actionButton: {
    minHeight: 52,
    borderRadius: 12,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginRight: 4,
  },
});
