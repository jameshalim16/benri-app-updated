import React, { useState, useCallback, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";

import VideoPlayer from "../components/VideoPlayer";
import InteractiveSubtitle from "../components/InteractiveSubtitle";
import WordPopup from "../components/WordPopup";
import { analyzeVideo, lookupWord, saveCard } from "../services/api";
import { VideoContext, TokenizedWord, TranscriptSegment, WordDefinition } from "../types";

type ScreenState = "idle" | "loading" | "ready";

export default function AnalyzerScreen() {
  const [url, setUrl] = useState("");
  const [screenState, setScreenState] = useState<ScreenState>("idle");
  const [video, setVideo] = useState<VideoContext | null>(null);
  const [currentTime, setCurrentTime] = useState(0);

  // Word popup state
  const [popupVisible, setPopupVisible] = useState(false);
  const [selectedWord, setSelectedWord] = useState<TokenizedWord | null>(null);
  const [selectedSegment, setSelectedSegment] = useState<TranscriptSegment | null>(null);
  const [definition, setDefinition] = useState<WordDefinition | null>(null);
  const [defLoading, setDefLoading] = useState(false);
  const [savedWords, setSavedWords] = useState<Set<string>>(new Set());

  const handleAnalyze = async () => {
    if (!url.trim()) return;
    setScreenState("loading");
    try {
      const result = await analyzeVideo(url.trim());
      setVideo(result);
      setScreenState("ready");
    } catch (err: any) {
      Alert.alert(
        "Could not process video",
        err?.response?.data?.detail ?? "Please check the URL and try again."
      );
      setScreenState("idle");
    }
  };

  const handleWordPress = useCallback(
    async (token: TokenizedWord, segment: TranscriptSegment) => {
      setSelectedWord(token);
      setSelectedSegment(segment);
      setDefinition(null);
      setPopupVisible(true);
      setDefLoading(true);
      try {
        // Use base_form for dictionary lookup (e.g. 食べ → 食べる)
        const def = await lookupWord(token.base_form);
        setDefinition(def);
      } catch {
        // offline fallback already handled in api layer
      } finally {
        setDefLoading(false);
      }
    },
    []
  );

  const handleSaveCard = async () => {
    if (!selectedWord || !selectedSegment || !video || !definition) return;
    try {
      await saveCard({
        word: definition.kanji,
        reading: definition.kana,
        meaning: definition.english_meaning,
        original_sentence: selectedSegment.text,
        audio_timestamp: selectedSegment.start,
        youtube_id: video.youtube_id,
      });
      setSavedWords((prev) => new Set(prev).add(selectedWord.word));
      setPopupVisible(false);
    } catch {
      Alert.alert("Error", "Could not save card. Please try again.");
    }
  };

  const alreadySaved = selectedWord ? savedWords.has(selectedWord.word) : false;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Analyzer</Text>
          <Text style={styles.headerSub}>Paste a YouTube URL to begin</Text>
        </View>

        {/* URL input bar */}
        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={url}
            onChangeText={setUrl}
            placeholder="https://youtube.com/watch?v=..."
            placeholderTextColor="#444466"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            returnKeyType="go"
            onSubmitEditing={handleAnalyze}
          />
          <TouchableOpacity
            style={[
              styles.analyzeBtn,
              (!url.trim() || screenState === "loading") && styles.analyzeBtnDisabled,
            ]}
            onPress={handleAnalyze}
            disabled={!url.trim() || screenState === "loading"}
          >
            {screenState === "loading" ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.analyzeBtnText}>Go</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Content area */}
        {screenState === "idle" && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>🎌</Text>
            <Text style={styles.emptyTitle}>Ready to immerse?</Text>
            <Text style={styles.emptyBody}>
              Paste any Japanese YouTube video URL above. Benri will
              transcribe it, split every word, and let you tap any word
              for an instant definition.
            </Text>
          </View>
        )}

        {screenState === "loading" && (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color="#FF4D6D" />
            <Text style={styles.loadingText}>Transcribing & tokenizing…</Text>
          </View>
        )}

        {screenState === "ready" && video && (
          <View style={styles.playerContainer}>
            <VideoPlayer
              videoId={video.youtube_id}
              onTimeUpdate={setCurrentTime}
            />
            <View style={styles.subtitleContainer}>
              <InteractiveSubtitle
                segments={video.transcript_json}
                currentTime={currentTime}
                onWordPress={handleWordPress}
              />
            </View>
          </View>
        )}

        {/* Word definition popup */}
        <WordPopup
          visible={popupVisible}
          word={selectedWord?.word ?? ""}
          sentence={selectedSegment?.text ?? ""}
          definition={definition}
          loading={defLoading}
          alreadySaved={alreadySaved}
          onClose={() => setPopupVisible(false)}
          onSave={handleSaveCard}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#0D0D14",
  },
  flex: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 14,
    color: "#7C7CAA",
    marginTop: 2,
  },
  inputRow: {
    flexDirection: "row",
    paddingHorizontal: 16,
    gap: 10,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    backgroundColor: "#1A1A2E",
    color: "#EEEEFF",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    borderWidth: 1,
    borderColor: "#2A2A3F",
  },
  analyzeBtn: {
    backgroundColor: "#FF4D6D",
    borderRadius: 12,
    paddingHorizontal: 20,
    justifyContent: "center",
    alignItems: "center",
    minWidth: 56,
  },
  analyzeBtnDisabled: {
    backgroundColor: "#4A2030",
  },
  analyzeBtnText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 15,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 64, marginBottom: 20 },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 12,
  },
  emptyBody: {
    fontSize: 15,
    color: "#7C7CAA",
    textAlign: "center",
    lineHeight: 22,
  },
  loadingState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  loadingText: {
    color: "#7C7CAA",
    fontSize: 15,
  },
  playerContainer: {
    flex: 1,
  },
  subtitleContainer: {
    flex: 1,
    backgroundColor: "#0D0D14",
  },
});
