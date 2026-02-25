import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { getDueCards, getUserCards, submitReview } from "../services/api";
import FlashCard from "../components/FlashCard";
import { UserCard } from "../types";

type DojoState = "overview" | "reviewing" | "finished" | "loading";

export default function DojoScreen() {
  const [dojoState, setDojoState] = useState<DojoState>("overview");
  const [allCards, setAllCards] = useState<UserCard[]>([]);
  const [dueCards, setDueCards] = useState<UserCard[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [sessionCorrect, setSessionCorrect] = useState(0);
  const [sessionTotal, setSessionTotal] = useState(0);

  const loadData = useCallback(async () => {
    try {
      const [all, due] = await Promise.all([
        getUserCards("default_user"),
        getDueCards("default_user"),
      ]);
      setAllCards(all);
      setDueCards(due);
    } catch {
      // Backend may not be running — show empty state
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startReview = () => {
    if (dueCards.length === 0) return;
    setCurrentIndex(0);
    setSessionCorrect(0);
    setSessionTotal(0);
    setDojoState("reviewing");
  };

  const handleReview = async (quality: number) => {
    const card = dueCards[currentIndex];
    try {
      await submitReview(card.id, quality);
    } catch {
      // Silently continue — offline mode
    }

    setSessionTotal((t) => t + 1);
    if (quality >= 3) setSessionCorrect((c) => c + 1);

    const nextIndex = currentIndex + 1;
    if (nextIndex >= dueCards.length) {
      setDojoState("finished");
      loadData(); // refresh counts
    } else {
      setCurrentIndex(nextIndex);
    }
  };

  const matureCount = allCards.filter((c) => c.repetitions >= 3).length;
  const learningCount = allCards.filter(
    (c) => c.repetitions > 0 && c.repetitions < 3
  ).length;
  const newCount = allCards.filter((c) => c.repetitions === 0).length;

  // ── Overview ──────────────────────────────────────────────────────────
  if (dojoState === "overview") {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Dojo</Text>
          <Text style={styles.headerSub}>Spaced repetition practice</Text>
        </View>

        {/* Stats grid */}
        <View style={styles.statsGrid}>
          <StatCard label="Due Today" value={dueCards.length} color="#FF4D6D" />
          <StatCard label="Total Cards" value={allCards.length} color="#7C7CAA" />
          <StatCard label="New" value={newCount} color="#FF9800" />
          <StatCard label="Learning" value={learningCount} color="#2196F3" />
          <StatCard label="Mature" value={matureCount} color="#4CAF50" />
          <StatCard
            label="Accuracy"
            value={
              sessionTotal > 0
                ? `${Math.round((sessionCorrect / sessionTotal) * 100)}%`
                : "—"
            }
            color="#9C27B0"
          />
        </View>

        {/* SRS legend */}
        <View style={styles.legendBox}>
          <Text style={styles.legendTitle}>How SRS works</Text>
          <Text style={styles.legendText}>
            Cards you recall well are shown less often. Difficult cards
            appear daily until they're memorized. Each review uses the{" "}
            <Text style={styles.legendHighlight}>SM-2 algorithm</Text> to
            schedule the optimal next review date.
          </Text>
        </View>

        {/* Start button */}
        {allCards.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyIcon}>📖</Text>
            <Text style={styles.emptyTitle}>No cards yet</Text>
            <Text style={styles.emptyBody}>
              Tap any Japanese word while watching a video in the Analyzer
              tab to save it here for review.
            </Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[styles.startBtn, dueCards.length === 0 && styles.startBtnDisabled]}
            onPress={startReview}
            disabled={dueCards.length === 0}
          >
            <Ionicons name="flash" size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.startBtnText}>
              {dueCards.length > 0
                ? `Review ${dueCards.length} card${dueCards.length !== 1 ? "s" : ""}`
                : "No cards due — come back later!"}
            </Text>
          </TouchableOpacity>
        )}
      </SafeAreaView>
    );
  }

  // ── Reviewing ─────────────────────────────────────────────────────────
  if (dojoState === "reviewing") {
    const currentCard = dueCards[currentIndex];

    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.reviewHeader}>
          <TouchableOpacity
            onPress={() => setDojoState("overview")}
            style={styles.backBtn}
          >
            <Ionicons name="close" size={24} color="#7C7CAA" />
          </TouchableOpacity>
          <Text style={styles.reviewTitle}>Review Session</Text>
          <View style={{ width: 36 }} />
        </View>

        {/* Progress bar */}
        <View style={styles.progressBarBg}>
          <View
            style={[
              styles.progressBarFill,
              {
                width: `${((currentIndex / dueCards.length) * 100).toFixed(0)}%` as any,
              },
            ]}
          />
        </View>

        <FlashCard
          card={currentCard}
          onReview={handleReview}
          cardIndex={currentIndex}
          totalCards={dueCards.length}
        />
      </SafeAreaView>
    );
  }

  // ── Finished ─────────────────────────────────────────────────────────
  if (dojoState === "finished") {
    const accuracy =
      sessionTotal > 0 ? Math.round((sessionCorrect / sessionTotal) * 100) : 0;

    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.finishedContainer}>
          <Text style={styles.finishedIcon}>
            {accuracy >= 80 ? "🎉" : accuracy >= 60 ? "👍" : "💪"}
          </Text>
          <Text style={styles.finishedTitle}>Session Complete!</Text>
          <Text style={styles.finishedAccuracy}>{accuracy}% accuracy</Text>
          <Text style={styles.finishedSub}>
            {sessionCorrect} / {sessionTotal} cards recalled correctly
          </Text>

          <View style={styles.finishedStats}>
            <View style={styles.finishedStat}>
              <Text style={styles.finishedStatValue}>{sessionTotal}</Text>
              <Text style={styles.finishedStatLabel}>Reviewed</Text>
            </View>
            <View style={styles.finishedStat}>
              <Text style={[styles.finishedStatValue, { color: "#4CAF50" }]}>
                {sessionCorrect}
              </Text>
              <Text style={styles.finishedStatLabel}>Correct</Text>
            </View>
            <View style={styles.finishedStat}>
              <Text style={[styles.finishedStatValue, { color: "#F44336" }]}>
                {sessionTotal - sessionCorrect}
              </Text>
              <Text style={styles.finishedStatLabel}>Again</Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => setDojoState("overview")}
          >
            <Text style={styles.doneBtnText}>Back to Dojo</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return null;
}

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: number | string;
  color: string;
}) {
  return (
    <View style={[statStyles.card, { borderColor: color + "33" }]}>
      <Text style={[statStyles.value, { color }]}>{value}</Text>
      <Text style={statStyles.label}>{label}</Text>
    </View>
  );
}

const statStyles = StyleSheet.create({
  card: {
    width: "30%",
    backgroundColor: "#12121F",
    borderRadius: 14,
    padding: 14,
    alignItems: "center",
    borderWidth: 1,
  },
  value: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 4,
  },
  label: {
    fontSize: 11,
    color: "#7C7CAA",
    fontWeight: "600",
    textAlign: "center",
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0D0D14" },

  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 16 },
  headerTitle: { fontSize: 28, fontWeight: "800", color: "#FFFFFF", letterSpacing: -0.5 },
  headerSub: { fontSize: 14, color: "#7C7CAA", marginTop: 2 },

  statsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 20,
    justifyContent: "space-between",
  },

  legendBox: {
    marginHorizontal: 16,
    backgroundColor: "#12121F",
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#2A2A3F",
  },
  legendTitle: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 15,
    marginBottom: 8,
  },
  legendText: { color: "#8888AA", fontSize: 13, lineHeight: 20 },
  legendHighlight: { color: "#FF4D6D", fontWeight: "600" },

  startBtn: {
    marginHorizontal: 16,
    backgroundColor: "#FF4D6D",
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  startBtnDisabled: { backgroundColor: "#3A1A25" },
  startBtnText: { color: "#fff", fontWeight: "800", fontSize: 17 },

  emptyBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 56, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: "700", color: "#FFFFFF", marginBottom: 10 },
  emptyBody: { fontSize: 15, color: "#7C7CAA", textAlign: "center", lineHeight: 22 },

  reviewHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    justifyContent: "space-between",
  },
  backBtn: { padding: 6 },
  reviewTitle: { fontSize: 17, fontWeight: "700", color: "#FFFFFF" },

  progressBarBg: {
    height: 4,
    backgroundColor: "#1E1E2E",
    marginHorizontal: 16,
    borderRadius: 2,
    marginBottom: 8,
  },
  progressBarFill: {
    height: 4,
    backgroundColor: "#FF4D6D",
    borderRadius: 2,
  },

  finishedContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
  },
  finishedIcon: { fontSize: 72, marginBottom: 16 },
  finishedTitle: { fontSize: 28, fontWeight: "800", color: "#FFFFFF", marginBottom: 8 },
  finishedAccuracy: { fontSize: 48, fontWeight: "800", color: "#FF4D6D", marginBottom: 4 },
  finishedSub: { fontSize: 15, color: "#7C7CAA", marginBottom: 32 },

  finishedStats: {
    flexDirection: "row",
    gap: 20,
    marginBottom: 40,
  },
  finishedStat: { alignItems: "center" },
  finishedStatValue: {
    fontSize: 32,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 4,
  },
  finishedStatLabel: { fontSize: 12, color: "#7C7CAA", fontWeight: "600" },

  doneBtn: {
    backgroundColor: "#FF4D6D",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 40,
  },
  doneBtnText: { color: "#fff", fontWeight: "800", fontSize: 17 },
});
