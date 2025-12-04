import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Platform,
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
import { formatTime24h } from '@/utils/dateUtils';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface SessionCardProps {
  fitnessClass: FitnessClass;
  userState: UserClassState;
  onPress: (fitnessClass: FitnessClass) => void; // Tap to open detail sheet
  onActionPress: (action: BookingAction, classId: string) => void;
  loading?: boolean;
}

// Class type to color mapping (customize as needed)
const CLASS_TYPE_COLORS: Record<string, string> = {
  Yoga: '#8E44AD',
  HIIT: '#E74C3C',
  Spin: '#3498DB',
  Pilates: '#2ECC71',
  Boxing: '#F39C12',
  default: Colors.primary,
};

export default function SessionCard({
  fitnessClass,
  userState,
  onPress,
  onActionPress,
  loading = false,
}: SessionCardProps) {
  const { t } = useTranslation();
  const capacityInfo = calculateCapacity(fitnessClass);
  const action = determineBookingAction(fitnessClass, userState);
  const classTypeColor = CLASS_TYPE_COLORS[fitnessClass.name] || CLASS_TYPE_COLORS.default;

  const renderActionButton = () => {
    const buttonConfig = getButtonConfig(action, t);

    return (
      <TouchableOpacity
        style={[
          styles.actionButton,
          { backgroundColor: buttonConfig.backgroundColor },
          loading && styles.actionButtonDisabled,
        ]}
        onPress={(e) => {
          e.stopPropagation(); // Prevent card tap
          onActionPress(action, fitnessClass.id);
        }}
        disabled={loading || action === 'full' || action === 'closed'}
        accessibilityLabel={buttonConfig.label}
        accessibilityRole="button"
        accessibilityState={{
          disabled: loading || action === 'full' || action === 'closed',
        }}
      >
        {loading ? (
          <ActivityIndicator size="small" color={Colors.white} />
        ) : (
          <>
            {buttonConfig.icon && (
              <IconSymbol
                name={buttonConfig.icon as any}
                size={16}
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
    );
  };

  return (
    <TouchableOpacity
      style={styles.card}
      onPress={() => onPress(fitnessClass)}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={`${fitnessClass.name} class with ${fitnessClass.instructor} at ${fitnessClass.startTime}`}
    >
      {/* Left: Color Strip */}
      <View style={[styles.colorStrip, { backgroundColor: classTypeColor }]} />

      {/* Left: Time Block */}
      <View style={styles.timeBlock}>
        <Text style={styles.timeText}>{formatTime24h(fitnessClass.startTime)}</Text>
        <Text style={styles.timeSeparator}>–</Text>
        <Text style={styles.timeText}>{formatTime24h(fitnessClass.endTime)}</Text>
      </View>

      {/* Middle: Content */}
      <View style={styles.contentBlock}>
        <View style={styles.titleRow}>
          <Text style={styles.className} numberOfLines={1}>
            {fitnessClass.name}
          </Text>
          {fitnessClass.intensity && (
            <View style={styles.intensityBadge}>
              <IconSymbol name="bolt.fill" size={10} color={Colors.primary} />
              <Text style={styles.intensityText}>{fitnessClass.intensity}</Text>
            </View>
          )}
        </View>

        <View style={styles.detailsRow}>
          <IconSymbol name="person.fill" size={12} color={Colors.darkGray} />
          <Text style={styles.detailText} numberOfLines={1}>
            {fitnessClass.instructor}
          </Text>
          <Text style={styles.dotSeparator}>•</Text>
          <IconSymbol name="location.fill" size={12} color={Colors.darkGray} />
          <Text style={styles.detailText} numberOfLines={1}>
            {fitnessClass.location}
          </Text>
        </View>

        {/* Icons row */}
        {(fitnessClass.requiresPass || userState.isOnWaitlist) && (
          <View style={styles.iconsRow}>
            {fitnessClass.requiresPass && (
              <View style={styles.iconBadge}>
                <IconSymbol name="tag.fill" size={10} color={Colors.darkGray} />
              </View>
            )}
            {userState.isOnWaitlist && userState.waitlistPosition && (
              <View style={styles.iconBadge}>
                <IconSymbol name="clock.fill" size={10} color={Colors.primary} />
                <Text style={styles.iconBadgeText}>#{userState.waitlistPosition}</Text>
              </View>
            )}
          </View>
        )}
      </View>

      {/* Right: Capacity & Action */}
      <View style={styles.rightBlock}>
        <View
          style={[
            styles.capacityPill,
            { backgroundColor: getCapacityBackgroundColor(capacityInfo.badgeColor) },
          ]}
        >
          <Text
            style={[
              styles.capacityText,
              { color: getCapacityColor(capacityInfo.badgeColor) },
            ]}
          >
            {getCapacityBadgeLabel(capacityInfo)}
          </Text>
        </View>

        {renderActionButton()}
      </View>
    </TouchableOpacity>
  );
}

/**
 * Determine the appropriate booking action based on class and user state
 */
function determineBookingAction(
  fitnessClass: FitnessClass,
  userState: UserClassState
): BookingAction {
  if (fitnessClass.isClosed) return 'closed';
  if (userState.canCheckIn) return 'check-in';
  if (userState.hasBooking) return 'booked';
  if (userState.isOnWaitlist) return 'on-waitlist';

  const isFull = fitnessClass.bookedCount >= fitnessClass.capacity;
  if (isFull) {
    return 'join-waitlist';
  }

  return 'book';
}

/**
 * Get button configuration based on action
 */
function getButtonConfig(action: BookingAction, t: any) {
  const configs: Record<
    BookingAction,
    { label: string; backgroundColor: string; textColor: string; icon?: string }
  > = {
    book: {
      label: t('schedule.book'),
      backgroundColor: Colors.primary,
      textColor: Colors.white,
      icon: undefined,
    },
    booked: {
      label: t('schedule.booked'),
      backgroundColor: Colors.success,
      textColor: Colors.white,
      icon: 'checkmark.circle.fill',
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
      label: t('schedule.onWaitlist'),
      backgroundColor: Colors.darkGray,
      textColor: Colors.white,
      icon: 'clock.fill',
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
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    minHeight: 88, // Ensure 44px+ touch target
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: {
        elevation: 1,
      },
    }),
  },
  colorStrip: {
    width: 4,
  },
  timeBlock: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 60,
  },
  timeText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.black,
  },
  timeSeparator: {
    fontSize: 12,
    color: Colors.darkGray,
    marginVertical: 2,
  },
  contentBlock: {
    flex: 1,
    paddingVertical: 12,
    paddingRight: 8,
    justifyContent: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  className: {
    fontSize: 16,
    fontWeight: 'bold',
    color: Colors.black,
    flex: 1,
  },
  intensityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  intensityText: {
    fontSize: 10,
    fontWeight: '600',
    color: Colors.primary,
  },
  detailsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 4,
  },
  detailText: {
    fontSize: 12,
    color: Colors.darkGray,
    maxWidth: 100,
  },
  dotSeparator: {
    fontSize: 10,
    color: Colors.darkGray,
  },
  iconsRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 2,
  },
  iconBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    backgroundColor: Colors.lightGray,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  iconBadgeText: {
    fontSize: 10,
    color: Colors.darkGray,
    fontWeight: '600',
  },
  rightBlock: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    minWidth: 90,
  },
  capacityPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  capacityText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  actionButton: {
    minHeight: 32, // Smaller button in card
    borderRadius: 8,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  actionButtonDisabled: {
    opacity: 0.6,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: 'bold',
  },
  buttonIcon: {
    marginRight: 2,
  },
});
