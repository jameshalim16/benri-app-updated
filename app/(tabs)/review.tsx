import { useState, useCallback } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { MOCK_DUE_CARDS, MOCK_DECKS, type FlashCard } from '../../constants/MockData';

type ReviewState = 'idle' | 'reviewing' | 'done';
type CardSide = 'front' | 'back';

const JLPT_COLORS: Record<string, string> = {
  N5: '#16A34A',
  N4: '#2563EB',
  N3: '#D97706',
  N2: '#C1121F',
  N1: '#7C3AED',
};

export default function ReviewScreen() {
  const insets = useSafeAreaInsets();
  const [reviewState, setReviewState] = useState<ReviewState>('idle');
  const [cards, setCards] = useState<FlashCard[]>([...MOCK_DUE_CARDS]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [cardSide, setCardSide] = useState<CardSide>('front');
  const [results, setResults] = useState<Record<string, 'again' | 'hard' | 'good' | 'easy'>>({});

  const currentCard = cards[currentIndex];
  const progress = cards.length > 0 ? currentIndex / cards.length : 0;
  const totalDue = MOCK_DUE_CARDS.length;

  const handleStartReview = () => {
    setReviewState('reviewing');
    setCurrentIndex(0);
    setCardSide('front');
    setResults({});
  };

  const handleFlip = () => {
    setCardSide((s) => (s === 'front' ? 'back' : 'front'));
  };

  const handleAnswer = useCallback((answer: 'again' | 'hard' | 'good' | 'easy') => {
    setResults((r) => ({ ...r, [currentCard.id]: answer }));

    if (currentIndex + 1 >= cards.length) {
      setReviewState('done');
    } else {
      setCurrentIndex((i) => i + 1);
      setCardSide('front');
    }
  }, [currentCard, currentIndex, cards.length]);

  const handleRestart = () => {
    setCards([...MOCK_DUE_CARDS]);
    setReviewState('idle');
    setCurrentIndex(0);
    setCardSide('front');
    setResults({});
  };

  if (reviewState === 'idle') {
    return (
      <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 16 }]}>
        <View style={styles.header}>
          <Text style={styles.screenTitle} accessibilityRole="header">Review</Text>
        </View>
        <ScrollView
          contentContainerStyle={styles.idleContent}
          showsVerticalScrollIndicator={false}
        >
          {/* Due count banner */}
          {totalDue > 0 ? (
            <View style={styles.dueBanner}>
              <Text style={styles.dueBannerEmoji} accessibilityElementsHidden>🗂</Text>
              <View>
                <Text style={styles.dueBannerCount}>{totalDue} cards due</Text>
                <Text style={styles.dueBannerSub}>Estimated time: ~{Math.ceil(totalDue * 0.5)} min</Text>
              </View>
            </View>
          ) : (
            <View style={[styles.dueBanner, styles.dueBannerEmpty]}>
              <Text style={styles.dueBannerEmoji} accessibilityElementsHidden>✅</Text>
              <View>
                <Text style={styles.dueBannerCount}>All caught up!</Text>
                <Text style={styles.dueBannerSub}>No cards due today</Text>
              </View>
            </View>
          )}

          {/* Decks */}
          <Text style={styles.sectionLabel} accessibilityRole="header">Your Decks</Text>
          {MOCK_DECKS.map((deck) => (
            <View
              key={deck.id}
              style={styles.deckCard}
              accessibilityLabel={`${deck.name} deck, ${deck.cardCount} cards, ${deck.dueCount} due`}
            >
              <View style={[styles.deckColor, { backgroundColor: deck.color }]} accessibilityElementsHidden />
              <View style={styles.deckInfo}>
                <Text style={styles.deckName}>{deck.name}</Text>
                <Text style={styles.deckMeta}>{deck.cardCount} cards</Text>
              </View>
              {deck.dueCount > 0 && (
                <View style={styles.deckDue}>
                  <Text style={styles.deckDueText}>{deck.dueCount} due</Text>
                </View>
              )}
            </View>
          ))}

          {/* Start button */}
          {totalDue > 0 && (
            <Pressable
              style={({ pressed }) => [styles.startButton, pressed && styles.startButtonPressed]}
              onPress={handleStartReview}
              accessibilityRole="button"
              accessibilityLabel={`Start review session with ${totalDue} cards`}
            >
              <Text style={styles.startButtonText}>Start Review Session</Text>
            </Pressable>
          )}
        </ScrollView>
      </View>
    );
  }

  if (reviewState === 'done') {
    const correct = Object.values(results).filter((r) => r === 'good' || r === 'easy').length;
    const pct = Math.round((correct / cards.length) * 100);
    return (
      <View style={[styles.root, styles.doneRoot, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
        <Text style={styles.doneEmoji} accessibilityElementsHidden>🎉</Text>
        <Text style={styles.doneTitle} accessibilityRole="header">Session complete!</Text>
        <Text style={styles.doneStat} accessibilityLabel={`Score: ${correct} out of ${cards.length} correct, ${pct} percent`}>
          {correct}/{cards.length} correct · {pct}%
        </Text>

        <View style={styles.doneBreakdown} accessibilityLabel="Answer breakdown">
          {(['again', 'hard', 'good', 'easy'] as const).map((key) => {
            const count = Object.values(results).filter((r) => r === key).length;
            const colors = { again: Colors.again, hard: Colors.hard, good: Colors.good, easy: Colors.easy };
            return (
              <View key={key} style={styles.doneBreakdownItem}>
                <View style={[styles.doneBreakdownDot, { backgroundColor: colors[key] }]} />
                <Text style={styles.doneBreakdownLabel}>{key.charAt(0).toUpperCase() + key.slice(1)}</Text>
                <Text style={styles.doneBreakdownCount}>{count}</Text>
              </View>
            );
          })}
        </View>

        <Pressable
          style={({ pressed }) => [styles.startButton, pressed && styles.startButtonPressed]}
          onPress={handleRestart}
          accessibilityRole="button"
          accessibilityLabel="Back to review overview"
        >
          <Text style={styles.startButtonText}>Back to Decks</Text>
        </Pressable>
      </View>
    );
  }

  // Reviewing state
  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + 24 }]}>
      {/* Progress */}
      <View style={styles.progressHeader}>
        <Pressable
          style={styles.closeButton}
          onPress={handleRestart}
          accessibilityRole="button"
          accessibilityLabel="Exit review session"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.closeText}>✕</Text>
        </Pressable>
        <View style={styles.progressBar} accessibilityLabel={`Progress: ${currentIndex} of ${cards.length} cards`}>
          <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
        </View>
        <Text style={styles.progressCount}>{currentIndex}/{cards.length}</Text>
      </View>

      {/* Card */}
      <Pressable
        style={styles.cardWrapper}
        onPress={handleFlip}
        accessibilityRole="button"
        accessibilityLabel={
          cardSide === 'front'
            ? `Flashcard showing: ${currentCard.word}, ${currentCard.reading}. Tap to reveal answer.`
            : `Answer: ${currentCard.definition}. Example: ${currentCard.exampleEn}. Tap to flip back.`
        }
        accessibilityHint={cardSide === 'front' ? 'Tap to see the definition' : 'Tap to see the word again'}
      >
        <View style={styles.card}>
          {/* JLPT badge */}
          {currentCard.jlptLevel && (
            <View
              style={[styles.jlptBadge, { backgroundColor: JLPT_COLORS[currentCard.jlptLevel] + '20' }]}
              accessibilityElementsHidden
            >
              <Text style={[styles.jlptText, { color: JLPT_COLORS[currentCard.jlptLevel] }]}>
                {currentCard.jlptLevel}
              </Text>
            </View>
          )}

          {cardSide === 'front' ? (
            <View style={styles.cardFront} accessibilityElementsHidden>
              <Text style={styles.wordJp}>{currentCard.word}</Text>
              <Text style={styles.wordReading}>{currentCard.reading}</Text>
              <Text style={styles.tapHint}>Tap to reveal</Text>
            </View>
          ) : (
            <View style={styles.cardBack} accessibilityElementsHidden>
              <Text style={styles.wordJpSmall}>{currentCard.word}</Text>
              <Text style={styles.definition}>{currentCard.definition}</Text>
              <View style={styles.exampleBlock}>
                <Text style={styles.exampleJp}>{currentCard.exampleJp}</Text>
                <Text style={styles.exampleEn}>{currentCard.exampleEn}</Text>
              </View>
            </View>
          )}
        </View>
      </Pressable>

      {/* Answer buttons — only shown on back */}
      {cardSide === 'back' && (
        <View style={styles.answerRow} accessibilityLabel="Rate your recall">
          {[
            { key: 'again' as const, label: 'Again', color: Colors.again },
            { key: 'hard' as const, label: 'Hard', color: Colors.hard },
            { key: 'good' as const, label: 'Good', color: Colors.good },
            { key: 'easy' as const, label: 'Easy', color: Colors.easy },
          ].map(({ key, label, color }) => (
            <Pressable
              key={key}
              style={({ pressed }) => [
                styles.answerButton,
                { borderColor: color },
                pressed && { backgroundColor: color + '18' },
              ]}
              onPress={() => handleAnswer(key)}
              accessibilityRole="button"
              accessibilityLabel={`Rate as ${label}`}
            >
              <Text style={[styles.answerLabel, { color }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {cardSide === 'front' && (
        <Text style={styles.flipHint} accessibilityElementsHidden>
          Tap card to reveal answer
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  screenTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },

  // Idle state
  idleContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 40,
    gap: 12,
  },
  dueBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    padding: 18,
  },
  dueBannerEmpty: {
    backgroundColor: Colors.success,
  },
  dueBannerEmoji: {
    fontSize: 32,
  },
  dueBannerCount: {
    ...Typography.h3,
    color: '#FFFFFF',
  },
  dueBannerSub: {
    ...Typography.bodySmall,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  sectionLabel: {
    ...Typography.labelLarge,
    color: Colors.textSecondary,
    marginTop: 8,
  },
  deckCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  deckColor: {
    width: 4,
    height: 36,
    borderRadius: 2,
  },
  deckInfo: {
    flex: 1,
    gap: 3,
  },
  deckName: {
    ...Typography.labelLarge,
    color: Colors.textPrimary,
  },
  deckMeta: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  deckDue: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  deckDueText: {
    ...Typography.labelSmall,
    color: Colors.primary,
  },
  startButton: {
    height: 56,
    backgroundColor: Colors.primary,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  startButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.99 }],
  },
  startButtonText: {
    ...Typography.labelLarge,
    color: Colors.textOnPrimary,
  },

  // Done state
  doneRoot: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 24,
  },
  doneEmoji: {
    fontSize: 56,
    marginBottom: 8,
  },
  doneTitle: {
    ...Typography.h2,
    color: Colors.textPrimary,
    textAlign: 'center',
  },
  doneStat: {
    ...Typography.bodyLarge,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  doneBreakdown: {
    flexDirection: 'row',
    gap: 20,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginVertical: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    width: '100%',
    justifyContent: 'center',
  },
  doneBreakdownItem: {
    alignItems: 'center',
    gap: 4,
  },
  doneBreakdownDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  doneBreakdownLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  doneBreakdownCount: {
    ...Typography.labelLarge,
    color: Colors.textPrimary,
  },

  // Reviewing state
  progressHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  closeButton: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: {
    fontSize: 16,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
  progressBar: {
    flex: 1,
    height: 6,
    backgroundColor: Colors.surfaceElevated,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: 3,
  },
  progressCount: {
    ...Typography.labelSmall,
    color: Colors.textSecondary,
    minWidth: 36,
    textAlign: 'right',
  },
  cardWrapper: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  card: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.shadowMedium,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 16,
    elevation: 6,
    gap: 16,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  jlptBadge: {
    position: 'absolute',
    top: 20,
    right: 20,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  jlptText: {
    ...Typography.labelMedium,
    fontWeight: '700',
  },
  cardFront: {
    alignItems: 'center',
    gap: 12,
  },
  wordJp: {
    fontSize: 52,
    color: Colors.textPrimary,
    fontWeight: '300',
    lineHeight: 64,
  },
  wordReading: {
    ...Typography.japanese,
    color: Colors.textSecondary,
  },
  tapHint: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    marginTop: 16,
  },
  cardBack: {
    alignItems: 'center',
    gap: 12,
    width: '100%',
  },
  wordJpSmall: {
    fontSize: 32,
    color: Colors.textPrimary,
    fontWeight: '300',
  },
  definition: {
    ...Typography.bodyLarge,
    color: Colors.textPrimary,
    textAlign: 'center',
    fontWeight: '500',
  },
  exampleBlock: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    padding: 14,
    width: '100%',
    gap: 4,
  },
  exampleJp: {
    ...Typography.japaneseSmall,
    color: Colors.textPrimary,
  },
  exampleEn: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  answerRow: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingBottom: 8,
    gap: 8,
  },
  answerButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.surface,
  },
  answerLabel: {
    ...Typography.labelMedium,
    fontWeight: '700',
  },
  flipHint: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingBottom: 24,
  },
});
