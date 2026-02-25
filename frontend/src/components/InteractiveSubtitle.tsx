import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from "react-native";
import { TranscriptSegment, TokenizedWord } from "../types";

// Particles and symbols should not be highlighted as tappable vocabulary
const NON_VOCAB_POS = new Set(["particle", "symbol", "auxiliary verb", "filler"]);

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

interface Props {
  segments: TranscriptSegment[];
  currentTime: number;
  onWordPress: (word: TokenizedWord, segment: TranscriptSegment) => void;
}

export default function InteractiveSubtitle({
  segments,
  currentTime,
  onWordPress,
}: Props) {
  // Find the currently active segment
  const activeSegment = segments.find(
    (seg) =>
      currentTime >= seg.start && currentTime < seg.start + seg.duration
  );

  return (
    <View style={styles.container}>
      {/* Active segment word-by-word display */}
      {activeSegment ? (
        <View style={styles.activeBox}>
          <Text style={styles.activeLabel}>NOW PLAYING</Text>
          <View style={styles.wordsRow}>
            {activeSegment.tokens.map((token, idx) => {
              const isVocab = !NON_VOCAB_POS.has(token.part_of_speech);
              return (
                <TouchableOpacity
                  key={idx}
                  onPress={() =>
                    isVocab && onWordPress(token, activeSegment)
                  }
                  activeOpacity={isVocab ? 0.6 : 1}
                  style={[styles.wordChip, isVocab && styles.vocabChip]}
                >
                  <Text
                    style={[
                      styles.wordText,
                      isVocab && styles.vocabText,
                    ]}
                  >
                    {token.word}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : (
        <View style={styles.placeholderBox}>
          <Text style={styles.placeholderText}>
            Play the video to see interactive subtitles
          </Text>
        </View>
      )}

      {/* Scrollable transcript timeline */}
      <Text style={styles.sectionHeader}>Transcript</Text>
      <ScrollView
        style={styles.scrollArea}
        showsVerticalScrollIndicator={false}
      >
        {segments.map((seg, idx) => {
          const isActive =
            currentTime >= seg.start &&
            currentTime < seg.start + seg.duration;

          return (
            <View
              key={idx}
              style={[styles.segmentRow, isActive && styles.activeSegmentRow]}
            >
              <Text style={styles.timestamp}>{formatTime(seg.start)}</Text>
              <View style={styles.segmentWords}>
                {seg.tokens.map((token, tidx) => {
                  const isVocab = !NON_VOCAB_POS.has(token.part_of_speech);
                  return (
                    <TouchableOpacity
                      key={tidx}
                      onPress={() => isVocab && onWordPress(token, seg)}
                      activeOpacity={isVocab ? 0.6 : 1}
                    >
                      <Text
                        style={[
                          styles.segToken,
                          isActive && styles.segTokenActive,
                          isVocab && styles.segTokenVocab,
                        ]}
                      >
                        {token.word}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  activeBox: {
    backgroundColor: "#1A1A2E",
    borderRadius: 14,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#FF4D6D33",
  },
  activeLabel: {
    fontSize: 10,
    color: "#FF4D6D",
    fontWeight: "700",
    letterSpacing: 1.5,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  wordsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  wordChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: "#252535",
  },
  vocabChip: {
    backgroundColor: "#2A1A3A",
    borderWidth: 1,
    borderColor: "#FF4D6D55",
  },
  wordText: {
    fontSize: 20,
    color: "#CCCCDD",
    fontWeight: "500",
  },
  vocabText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },
  placeholderBox: {
    backgroundColor: "#1A1A2E",
    borderRadius: 14,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
  },
  placeholderText: {
    color: "#666688",
    fontSize: 14,
  },
  sectionHeader: {
    fontSize: 12,
    color: "#7C7CAA",
    fontWeight: "700",
    letterSpacing: 1,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  scrollArea: {
    flex: 1,
  },
  segmentRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginBottom: 2,
    alignItems: "flex-start",
  },
  activeSegmentRow: {
    backgroundColor: "#1E1E32",
  },
  timestamp: {
    fontSize: 12,
    color: "#55558A",
    fontWeight: "600",
    width: 38,
    paddingTop: 2,
    fontVariant: ["tabular-nums"],
  },
  segmentWords: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
  },
  segToken: {
    fontSize: 15,
    color: "#8888AA",
    lineHeight: 22,
  },
  segTokenActive: {
    color: "#CCCCEE",
  },
  segTokenVocab: {
    color: "#DDDDFF",
    fontWeight: "600",
  },
});
