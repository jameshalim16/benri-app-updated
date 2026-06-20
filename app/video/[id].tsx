import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { MOCK_VIDEOS } from '../../constants/MockData';

const DIFFICULTY_COLORS: Record<string, { text: string; bg: string }> = {
  Beginner: { text: Colors.beginner, bg: Colors.beginnerBg },
  Intermediate: { text: Colors.intermediate, bg: Colors.intermediateBg },
  Advanced: { text: Colors.advanced, bg: Colors.advancedBg },
};

export default function VideoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const video = MOCK_VIDEOS.find((v) => v.id === id);

  if (!video) {
    return (
      <View style={styles.errorState}>
        <Text style={styles.errorTitle} accessibilityRole="alert">Video not found</Text>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Go back">
          <Text style={styles.backLink}>← Go back</Text>
        </Pressable>
      </View>
    );
  }

  const difficulty = DIFFICULTY_COLORS[video.difficulty];

  return (
    <View style={[styles.root, { paddingBottom: insets.bottom + 16 }]}>
      {/* Video player placeholder */}
      <View
        style={styles.playerPlaceholder}
        accessibilityLabel={`Video player for: ${video.title}. YouTube embed requires the full app build.`}
        accessibilityRole="none"
      >
        <Text style={styles.playerIcon} accessibilityElementsHidden>▶</Text>
        <Text style={styles.playerLabel}>Video player</Text>
        <Text style={styles.playerSub}>Requires native build with react-native-youtube-iframe</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Metadata */}
        <View style={styles.metaRow}>
          <View style={[styles.difficultyBadge, { backgroundColor: difficulty.bg }]}>
            <Text style={[styles.difficultyText, { color: difficulty.text }]}>
              {video.difficulty}
            </Text>
          </View>
          <Text style={styles.duration} accessibilityLabel={`Duration: ${video.duration}`}>{video.duration}</Text>
          <Text style={styles.wordCount} accessibilityLabel={`${video.wordCount} Japanese words`}>
            {video.wordCount} words
          </Text>
        </View>

        <Text style={styles.title} accessibilityRole="header">{video.title}</Text>
        <Text style={styles.channel}>{video.channelName}</Text>
        <Text style={styles.description}>{video.description}</Text>

        {/* Caption area placeholder */}
        <View style={styles.captionArea} accessibilityLabel="Caption area — tap words to look them up">
          <Text style={styles.captionLabelJp}>
            東京の朝は静かで{' '}
            <Text
              style={styles.captionWord}
              onPress={() => Alert.alert('Word Lookup', '美しい (うつくしい)\nbeautiful; pretty\n\nJLPT N4')}
              accessibilityRole="button"
              accessibilityLabel="美しい — tap to look up"
            >
              美しい
            </Text>
            {' '}です。
          </Text>
          <Text style={styles.captionLabelEn}>
            Tokyo mornings are quiet and beautiful.
          </Text>
        </View>

        <Pressable
          style={({ pressed }) => [styles.addDeckButton, pressed && styles.addDeckButtonPressed]}
          onPress={() => Alert.alert('Add to Deck', 'Select a deck to save this word.')}
          accessibilityRole="button"
          accessibilityLabel="Add word to flashcard deck"
        >
          <Text style={styles.addDeckText}>＋ Add to Deck</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  playerPlaceholder: {
    height: 220,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  playerIcon: {
    fontSize: 40,
    color: '#FFFFFF',
  },
  playerLabel: {
    ...Typography.labelLarge,
    color: '#FFFFFF',
  },
  playerSub: {
    ...Typography.caption,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
  content: {
    padding: 20,
    gap: 10,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  difficultyBadge: {
    borderRadius: 6,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: '700',
  },
  duration: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  wordCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  title: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  channel: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  description: {
    ...Typography.bodyMedium,
    color: Colors.textSecondary,
    lineHeight: 22,
  },
  captionArea: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    gap: 6,
    borderWidth: 1,
    borderColor: Colors.border,
    marginTop: 8,
  },
  captionLabelJp: {
    ...Typography.japanese,
    color: Colors.textPrimary,
  },
  captionWord: {
    color: Colors.primary,
    textDecorationLine: 'underline',
    fontWeight: '600',
  },
  captionLabelEn: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  addDeckButton: {
    height: 52,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  addDeckButtonPressed: {
    opacity: 0.9,
  },
  addDeckText: {
    ...Typography.labelLarge,
    color: Colors.textOnPrimary,
  },
  errorState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  errorTitle: {
    ...Typography.h4,
    color: Colors.textSecondary,
  },
  backLink: {
    ...Typography.bodyMedium,
    color: Colors.primary,
  },
});
