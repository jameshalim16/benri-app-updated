import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Dimensions,
} from "react-native";
import { UserCard, ReviewButton } from "../types";

const { width } = Dimensions.get("window");

const REVIEW_BUTTONS: ReviewButton[] = [
  { label: "Again", quality: 0, color: "#F44336" },
  { label: "Hard", quality: 1, color: "#FF9800" },
  { label: "Good", quality: 3, color: "#4CAF50" },
  { label: "Easy", quality: 5, color: "#2196F3" },
];

interface Props {
  card: UserCard;
  onReview: (quality: number) => void;
  cardIndex: number;
  totalCards: number;
}

export default function FlashCard({
  card,
  onReview,
  cardIndex,
  totalCards,
}: Props) {
  const [isFlipped, setIsFlipped] = useState(false);
  const flipAnim = useRef(new Animated.Value(0)).current;

  const flip = () => {
    if (isFlipped) return;
    Animated.spring(flipAnim, {
      toValue: 1,
      friction: 8,
      tension: 40,
      useNativeDriver: true,
    }).start(() => setIsFlipped(true));
  };

  const handleReview = (quality: number) => {
    // Reset for next card
    flipAnim.setValue(0);
    setIsFlipped(false);
    onReview(quality);
  };

  const frontRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const backRotate = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["180deg", "360deg"],
  });

  const frontOpacity = flipAnim.interpolate({
    inputRange: [0, 0.5, 0.5],
    outputRange: [1, 1, 0],
  });

  const backOpacity = flipAnim.interpolate({
    inputRange: [0.5, 0.5, 1],
    outputRange: [0, 1, 1],
  });

  const maturityLabel =
    card.repetitions === 0
      ? "New"
      : card.repetitions < 3
      ? "Learning"
      : "Mature";

  const maturityColor =
    card.repetitions === 0
      ? "#FF9800"
      : card.repetitions < 3
      ? "#2196F3"
      : "#4CAF50";

  return (
    <View style={styles.container}>
      {/* Progress */}
      <View style={styles.progressRow}>
        <Text style={styles.progressText}>
          {cardIndex + 1} / {totalCards}
        </Text>
        <View style={[styles.maturityBadge, { backgroundColor: maturityColor + "33" }]}>
          <Text style={[styles.maturityText, { color: maturityColor }]}>
            {maturityLabel}
          </Text>
        </View>
      </View>

      {/* Card front */}
      <Animated.View
        style={[
          styles.card,
          styles.cardFront,
          { transform: [{ rotateY: frontRotate }], opacity: frontOpacity },
        ]}
      >
        <Text style={styles.cardWord}>{card.word}</Text>
        {card.reading !== card.word && (
          <Text style={styles.cardReading}>{card.reading}</Text>
        )}
        <TouchableOpacity style={styles.flipBtn} onPress={flip}>
          <Text style={styles.flipBtnText}>Show Answer</Text>
        </TouchableOpacity>
      </Animated.View>

      {/* Card back */}
      <Animated.View
        style={[
          styles.card,
          styles.cardBack,
          { transform: [{ rotateY: backRotate }], opacity: backOpacity },
        ]}
        pointerEvents={isFlipped ? "auto" : "none"}
      >
        <Text style={styles.backWord}>{card.word}</Text>
        {card.reading !== card.word && (
          <Text style={styles.backReading}>{card.reading}</Text>
        )}
        <View style={styles.divider} />
        <Text style={styles.meaningText}>{card.meaning}</Text>
        <View style={styles.contextBox}>
          <Text style={styles.contextLabel}>Context</Text>
          <Text style={styles.contextText}>{card.original_sentence}</Text>
        </View>

        {/* Rating buttons */}
        <View style={styles.ratingRow}>
          {REVIEW_BUTTONS.map((btn) => (
            <TouchableOpacity
              key={btn.quality}
              style={[styles.ratingBtn, { borderColor: btn.color }]}
              onPress={() => handleReview(btn.quality)}
            >
              <Text style={[styles.ratingBtnText, { color: btn.color }]}>
                {btn.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </Animated.View>
    </View>
  );
}

const CARD_WIDTH = width - 48;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 24,
    paddingTop: 16,
  },
  progressRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: CARD_WIDTH,
    marginBottom: 20,
  },
  progressText: {
    color: "#7C7CAA",
    fontSize: 14,
    fontWeight: "600",
  },
  maturityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  maturityText: {
    fontSize: 12,
    fontWeight: "700",
  },
  card: {
    width: CARD_WIDTH,
    minHeight: 340,
    borderRadius: 20,
    padding: 28,
    alignItems: "center",
    justifyContent: "center",
    backfaceVisibility: "hidden",
  },
  cardFront: {
    backgroundColor: "#12121F",
    borderWidth: 1,
    borderColor: "#2A2A3F",
  },
  cardBack: {
    backgroundColor: "#0F0F1E",
    borderWidth: 1,
    borderColor: "#FF4D6D33",
    position: "absolute",
    top: 52,
    justifyContent: "flex-start",
  },
  cardWord: {
    fontSize: 56,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 8,
  },
  cardReading: {
    fontSize: 20,
    color: "#AAAACC",
    marginBottom: 32,
  },
  flipBtn: {
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#FF4D6D",
  },
  flipBtnText: {
    color: "#FF4D6D",
    fontWeight: "700",
    fontSize: 15,
  },
  backWord: {
    fontSize: 38,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  backReading: {
    fontSize: 16,
    color: "#AAAACC",
    marginBottom: 12,
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#2A2A3F",
    marginVertical: 12,
  },
  meaningText: {
    fontSize: 20,
    color: "#E0E0F0",
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 16,
  },
  contextBox: {
    backgroundColor: "#1A1A2E",
    borderRadius: 10,
    padding: 12,
    width: "100%",
    marginBottom: 24,
  },
  contextLabel: {
    fontSize: 10,
    color: "#FF4D6D",
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  contextText: {
    fontSize: 14,
    color: "#AAAACC",
    lineHeight: 20,
  },
  ratingRow: {
    flexDirection: "row",
    gap: 8,
    width: "100%",
  },
  ratingBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    alignItems: "center",
  },
  ratingBtnText: {
    fontWeight: "700",
    fontSize: 13,
  },
});
