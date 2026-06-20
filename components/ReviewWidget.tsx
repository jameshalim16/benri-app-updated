import { FC } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';
import { Typography } from '../constants/Typography';

interface ReviewWidgetProps {
  dueCount: number;
  streak: number;
  onStartReview: () => void;
}

export const ReviewWidget: FC<ReviewWidgetProps> = ({ dueCount, streak, onStartReview }) => {
  const hasDueCards = dueCount > 0;

  return (
    <View style={styles.container} accessibilityRole="none">
      <View style={styles.streakRow}>
        <View style={styles.streakBadge} accessibilityLabel={`${streak} day streak`}>
          <Text style={styles.streakIcon} accessibilityElementsHidden>🔥</Text>
          <Text style={styles.streakText}>{streak} day streak</Text>
        </View>
        <Text style={styles.streakSubtext}>Keep it up!</Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          styles.reviewButton,
          !hasDueCards && styles.reviewButtonEmpty,
          pressed && styles.reviewButtonPressed,
        ]}
        onPress={onStartReview}
        accessibilityRole="button"
        accessibilityLabel={
          hasDueCards
            ? `Start review. ${dueCount} card${dueCount !== 1 ? 's' : ''} due today`
            : 'No cards due. All caught up!'
        }
        accessibilityHint="Opens the SRS review session"
        disabled={!hasDueCards}
      >
        <View style={styles.reviewButtonContent}>
          <View style={styles.reviewLeft}>
            <Text style={styles.reviewIcon} accessibilityElementsHidden>
              {hasDueCards ? '🗂' : '✅'}
            </Text>
            <View>
              <Text style={[styles.reviewTitle, !hasDueCards && styles.reviewTitleEmpty]}>
                {hasDueCards ? `${dueCount} card${dueCount !== 1 ? 's' : ''} due` : 'All caught up!'}
              </Text>
              <Text style={styles.reviewSubtitle}>
                {hasDueCards ? 'Tap to start your review session' : 'Check back tomorrow'}
              </Text>
            </View>
          </View>
          {hasDueCards && (
            <View style={styles.reviewArrow} accessibilityElementsHidden>
              <Text style={styles.reviewArrowText}>→</Text>
            </View>
          )}
        </View>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  streakRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFF7ED',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  streakIcon: {
    fontSize: 16,
  },
  streakText: {
    ...Typography.labelMedium,
    color: Colors.streak,
  },
  streakSubtext: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  reviewButton: {
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 16,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  reviewButtonEmpty: {
    backgroundColor: Colors.surfaceElevated,
    shadowOpacity: 0,
    elevation: 0,
  },
  reviewButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  reviewButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reviewLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reviewIcon: {
    fontSize: 28,
  },
  reviewTitle: {
    ...Typography.h4,
    color: Colors.textOnPrimary,
  },
  reviewTitleEmpty: {
    color: Colors.textSecondary,
  },
  reviewSubtitle: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  reviewArrow: {
    width: 36,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewArrowText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
});
