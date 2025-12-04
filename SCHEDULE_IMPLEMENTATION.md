# Schedule/Calendar Screen Implementation

## Overview

A complete mobile-first, responsive Schedule/Calendar screen for DL Fitness Bookings with UX similar to WodBuster. Features fast weekly browsing, simple daily list of sessions, big action buttons, and crystal-clear capacity information.

## ✅ Completed Features

### 1. **Core UX Components**

#### WeekRibbon (`components/schedule/WeekRibbon.tsx`)
- Monday–Sunday week navigation with today highlighted
- Previous/next week arrows
- Smooth horizontal scrolling
- 44px minimum touch targets (accessibility)
- Madrid timezone aware

#### SessionCard (`components/schedule/SessionCard.tsx`)
- 24h time format (HH:mm)
- Class name, location, coach, intensity/tag display
- Capacity badge with color coding:
  - **Green**: >30% spots left
  - **Amber**: 1-30% spots left
  - **Red**: Full (0 spots)
  - **Grey**: Closed for booking
- Dynamic action buttons:
  - Book, Booked ✔, Cancel, Join Waitlist, On Waitlist, Full, Check-in (QR), Closed
- Small icons: ⚡ intensity, 🏷️ pass required, ⏳ waitlist position
- Spots left counter (e.g., "3/12")

#### DayListView (`components/schedule/DayListView.tsx`)
- Sessions grouped by date
- Section headers with day name and class count
- Pull-to-refresh support
- Empty state with friendly message
- Smooth scrolling performance

#### StickyBar (`components/schedule/StickyBar.tsx`)
- Shows selected date, total sessions, total available spots
- Filter icon (active state indicator)
- "Clear Filters" button when filters are active
- Sticky positioning with shadow

#### FilterModal (`components/schedule/FilterModal.tsx`)
- Full-screen modal with filters:
  - **Location**: Multi-select chips
  - **Coach**: Multi-select chips
  - **Class Type**: Multi-select chips
  - **Time Range**: Morning (6-12h), Afternoon (12-18h), Evening (18-23h)
  - **Intensity**: Multi-select chips
  - **Show Only Available**: Toggle switch
- "Reset" and "Apply Filters" buttons
- 44px minimum touch targets

### 2. **Booking Rules & States**

#### Capacity Management (`utils/capacityUtils.ts`)
- Hard capacity limits enforced
- Real-time bookedCount tracking
- spotsLeft calculation
- Badge color determination logic

#### Waitlist System (`services/bookingService.ts`)
- FIFO (First In, First Out) queue
- Position tracking (1-indexed)
- Auto-promotion ready (when spot opens)
- Grace period support (30 min default to confirm)

#### Cancellation Rules
- **Free cancellation**: ≥3 hours before start
- **Late cancellation**: <3 hours (marked, no credit refund)
- Implemented in `canCancelFree()` utility

#### Check-in Window
- Available: 15 minutes before → 10 minutes after class start
- Shows QR "Check-in" button within window
- Implemented in `isWithinCheckInWindow()` utility

### 3. **Localization & Timezone**

#### Madrid Timezone (`utils/dateUtils.ts`)
- All dates use `Europe/Madrid` timezone
- date-fns-tz for conversion
- Functions: `getMadridTime()`, `toMadridTime()`, `fromMadridTime()`

#### Date Formatting
- **Day/Month**: "dd MMM" (e.g., "15 Jan")
- **Full Date**: "EEEE, dd MMM" (e.g., "Monday, 15 Jan")
- **Time**: 24h format "HH:mm"

#### Translations
- **English** (`locales/en.json`) - Complete
- **Spanish** (`locales/es.json`) - Complete
- All UI strings use `t('schedule.key')` from i18next

### 4. **Accessibility**

✅ **Touch Targets**: All interactive elements ≥44px (iOS HIG standard)
✅ **Semantic Roles**: Buttons, switches, and interactive elements have proper `accessibilityRole`
✅ **Labels**: Clear `accessibilityLabel` on all controls
✅ **States**: `accessibilityState` for selected/disabled states
✅ **High Contrast**: Color combinations meet WCAG AA standards

### 5. **Firebase Integration**

#### Collections
- `fitnessClasses` - Class schedule
- `bookings` - User bookings
- `waitlist` - Waitlist entries

#### Services
- **classesService.ts**: Fetch classes, apply filters, calculate stats
- **bookingService.ts**: Book, cancel, waitlist, check-in operations

#### Transaction Safety
- Atomic booking operations (prevent double-booking)
- Race condition protection
- Capacity checks before confirming

### 6. **Performance Optimizations**

- Pull-to-refresh for data updates
- Parallel data fetching (classes, bookings, waitlist)
- Memoized filter options extraction
- Efficient section list rendering

## 📁 File Structure

```
app/(tabs)/
  └── schedule.tsx                    # Main Schedule screen

components/schedule/
  ├── WeekRibbon.tsx                  # Week navigation
  ├── SessionCard.tsx                 # Individual class card
  ├── DayListView.tsx                 # Grouped day list
  ├── StickyBar.tsx                   # Summary bar
  └── FilterModal.tsx                 # Filter modal

services/
  ├── classesService.ts               # Class queries & filters
  └── bookingService.ts               # Booking operations

utils/
  ├── dateUtils.ts                    # Timezone & date helpers
  └── capacityUtils.ts                # Capacity calculations

types/
  └── index.ts                        # TypeScript interfaces

locales/
  ├── en.json                         # English translations
  └── es.json                         # Spanish translations
```

## 🚀 Usage

### Navigation
The Schedule screen is accessible via the tab bar (calendar icon) between Home and Explore.

### User Flow
1. User opens Schedule tab
2. Sees current week with today highlighted
3. Browses weeks with arrow buttons
4. Views classes for selected date
5. Applies filters (optional)
6. Books/cancels/waitlists classes
7. Checks in when within check-in window

## 🔧 Configuration

### Booking Rules (`services/bookingService.ts`)
```typescript
export const DEFAULT_BOOKING_CONFIG: BookingConfig = {
  cancellationWindowHours: 3,         // Free cancellation cutoff
  checkInWindowMinutesBefore: 15,     // Check-in opens
  checkInWindowMinutesAfter: 10,      // Check-in closes
  waitlistPromotionGraceMinutes: 30,  // Grace period for promoted users
};
```

### Time Ranges (`utils/dateUtils.ts`)
```typescript
const ranges = {
  morning: { start: 6, end: 12 },
  afternoon: { start: 12, end: 18 },
  evening: { start: 18, end: 23 },
};
```

## ⚠️ Pending Features

### Pass/Credit Validation Modal
Currently has inline TODO comments in `schedule.tsx`:
- Check user credits before booking
- Show upsell modal if insufficient credits
- Navigate to credit purchase screen

**Implementation needed**:
1. Create `UserDataContext` to fetch user profile from Firestore
2. Add credit balance to user state
3. Create `CreditUpsellModal` component
4. Implement credit deduction/refund logic

### Waitlist Auto-Promotion
Backend logic needed:
1. Cloud Function triggered on booking cancellation
2. Promote next person in waitlist (FIFO)
3. Send push notification to promoted user
4. Set grace period expiration timestamp
5. Handle grace period timeout (pass to next if not confirmed)

### Push Notifications
Not yet implemented:
- Waitlist promotion alerts
- Class reminder (e.g., 1 hour before)
- Cancellation confirmations

## 📱 Testing Checklist

- [ ] Week navigation (previous/next)
- [ ] Day selection and highlighting
- [ ] Filter application and clearing
- [ ] Book a class (happy path)
- [ ] Cancel booking (free cancellation)
- [ ] Cancel booking (late cancellation warning)
- [ ] Join waitlist when class is full
- [ ] Leave waitlist
- [ ] Check-in within window
- [ ] Check-in button hidden outside window
- [ ] Capacity badges update correctly
- [ ] Pull-to-refresh
- [ ] Empty states
- [ ] Spanish localization
- [ ] Dark mode compatibility
- [ ] Accessibility with screen reader

## 🎨 Design Tokens

### Colors (from `constants/colors.ts`)
- **Primary**: `#F25756` (Coral Red - main brand)
- **Success**: `#34C759` (Green capacity badge)
- **Warning**: `#FF9500` (Amber capacity badge)
- **Error**: `#FF3B30` (Red capacity badge, cancel button)
- **Disabled**: `#8E8E93` (Grey capacity badge)

### Typography
- **Card Title**: 18px bold
- **Time**: 16px bold
- **Body**: 14-16px regular
- **Caption**: 12px regular

## 🔒 Security Considerations

1. **Transaction Safety**: All booking operations use Firestore transactions
2. **Authorization**: User must be authenticated (checked via `useAuth()`)
3. **Capacity Checks**: Re-validated server-side before confirming booking
4. **Double-booking Prevention**: Query existing bookings before creating new one

## 📊 Future Enhancements

1. **Week Grid View**: Optional toggle from day list to week grid
2. **Class Details Screen**: Tap card to view full class description, reviews, instructor bio
3. **Favorites**: Favorite coaches/classes for quick filtering
4. **Calendar Integration**: Export to device calendar
5. **Recurring Bookings**: Book multiple weeks at once
6. **Social Features**: See who else is booked, invite friends
7. **Analytics**: Track most popular classes, peak booking times

## 🐛 Known Issues

None at this time. Report issues as they arise.

## 📖 Related Documentation

- [Firebase Setup](./FIREBASE_SETUP.md)
- [TypeScript Types](./types/index.ts)
- [Date Utilities](./utils/dateUtils.ts)
- [Booking Service](./services/bookingService.ts)

---

**Implementation Status**: ✅ Core features complete | ⚠️ Credit validation pending
**Last Updated**: 2025-11-07
