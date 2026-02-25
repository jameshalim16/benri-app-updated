import React from "react";
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { WordDefinition } from "../types";

const JLPT_COLORS: Record<string, string> = {
  N5: "#4CAF50",
  N4: "#8BC34A",
  N3: "#FFC107",
  N2: "#FF9800",
  N1: "#F44336",
};

interface Props {
  visible: boolean;
  word: string;
  sentence: string;
  definition: WordDefinition | null;
  loading: boolean;
  alreadySaved: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function WordPopup({
  visible,
  word,
  sentence,
  definition,
  loading,
  alreadySaved,
  onClose,
  onSave,
}: Props) {
  const jlptColor = definition?.jlpt_level
    ? JLPT_COLORS[definition.jlpt_level] ?? "#888"
    : "#888";

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <TouchableOpacity
        style={styles.backdrop}
        activeOpacity={1}
        onPress={onClose}
      />
      <View style={styles.sheet}>
        {/* Header */}
        <View style={styles.handle} />

        {loading ? (
          <ActivityIndicator
            size="large"
            color="#FF4D6D"
            style={{ marginVertical: 40 }}
          />
        ) : (
          <>
            {/* Word + Reading */}
            <Text style={styles.wordText}>{definition?.kanji ?? word}</Text>
            {definition?.kana && definition.kana !== definition.kanji && (
              <Text style={styles.readingText}>{definition.kana}</Text>
            )}

            {/* Badges */}
            <View style={styles.badgeRow}>
              {definition?.jlpt_level && (
                <View style={[styles.badge, { backgroundColor: jlptColor + "33" }]}>
                  <Text style={[styles.badgeText, { color: jlptColor }]}>
                    {definition.jlpt_level}
                  </Text>
                </View>
              )}
              {definition?.part_of_speech && (
                <View style={[styles.badge, { backgroundColor: "#333355" }]}>
                  <Text style={[styles.badgeText, { color: "#AAAACC" }]}>
                    {definition.part_of_speech}
                  </Text>
                </View>
              )}
            </View>

            {/* Meaning */}
            <View style={styles.meaningBox}>
              <Text style={styles.meaningLabel}>Meaning</Text>
              <Text style={styles.meaningText}>
                {definition?.english_meaning ?? "—"}
              </Text>
            </View>

            {/* Context sentence */}
            <View style={styles.contextBox}>
              <Text style={styles.contextLabel}>Context</Text>
              <Text style={styles.contextText}>{sentence}</Text>
            </View>

            {/* Action buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
                <Text style={styles.closeBtnText}>Close</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.saveBtn, alreadySaved && styles.savedBtn]}
                onPress={onSave}
                disabled={alreadySaved}
              >
                <Ionicons
                  name={alreadySaved ? "checkmark-circle" : "bookmark-outline"}
                  size={18}
                  color="#fff"
                  style={{ marginRight: 6 }}
                />
                <Text style={styles.saveBtnText}>
                  {alreadySaved ? "Saved" : "Save Card"}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    </Modal>
  );
}

const { width } = Dimensions.get("window");

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
  },
  sheet: {
    backgroundColor: "#12121F",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    borderTopWidth: 1,
    borderColor: "#2A2A3F",
  },
  handle: {
    width: 40,
    height: 4,
    backgroundColor: "#444",
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 20,
  },
  wordText: {
    fontSize: 42,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 4,
  },
  readingText: {
    fontSize: 18,
    color: "#AAAACC",
    textAlign: "center",
    marginBottom: 12,
  },
  badgeRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginBottom: 20,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  meaningBox: {
    backgroundColor: "#1A1A2E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  meaningLabel: {
    fontSize: 11,
    color: "#FF4D6D",
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  meaningText: {
    fontSize: 18,
    color: "#E0E0F0",
    fontWeight: "500",
  },
  contextBox: {
    backgroundColor: "#1A1A2E",
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  contextLabel: {
    fontSize: 11,
    color: "#7C7CAA",
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 4,
    textTransform: "uppercase",
  },
  contextText: {
    fontSize: 15,
    color: "#B0B0C8",
    lineHeight: 22,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 12,
  },
  closeBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#333355",
    alignItems: "center",
  },
  closeBtnText: {
    color: "#AAAACC",
    fontWeight: "600",
    fontSize: 15,
  },
  saveBtn: {
    flex: 2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: "#FF4D6D",
  },
  savedBtn: {
    backgroundColor: "#2E7D32",
  },
  saveBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
});
