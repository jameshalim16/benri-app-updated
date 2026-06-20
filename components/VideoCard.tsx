import { FC } from 'react';
import {
  View,
  Text,
  Image,
  Pressable,
  StyleSheet,
  AccessibilityInfo,
} from 'react-native';
import { Colors } from '../constants/Colors';
import { Typography } from '../constants/Typography';
import { Video, Difficulty } from '../constants/MockData';

interface VideoCardProps {
  video: Video;
  onPress: (video: Video) => void;
  variant?: 'default' | 'compact' | 'featured';
}

const DIFFICULTY_COLORS: Record<Difficulty, { text: string; bg: string }> = {
  Beginner: { text: Colors.beginner, bg: Colors.beginnerBg },
  Intermediate: { text: Colors.intermediate, bg: Colors.intermediateBg },
  Advanced: { text: Colors.advanced, bg: Colors.advancedBg },
};

export const VideoCard: FC<VideoCardProps> = ({ video, onPress, variant = 'default' }) => {
  const difficulty = DIFFICULTY_COLORS[video.difficulty];
  const isFeatured = variant === 'featured';
  const isCompact = variant === 'compact';

  const accessibilityLabel = [
    video.title,
    `by ${video.channelName}`,
    `${video.difficulty} level`,
    `${video.duration}`,
    `${video.wordCount} Japanese words`,
    video.isNew ? 'New' : '',
  ].filter(Boolean).join(', ');

  return (
    <Pressable
      onPress={() => onPress(video)}
      style={({ pressed }) => [
        styles.card,
        isFeatured && styles.cardFeatured,
        isCompact && styles.cardCompact,
        pressed && styles.cardPressed,
      ]}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint="Tap to open video"
    >
      <View style={[styles.thumbnailContainer, isFeatured && styles.thumbnailFeatured, isCompact && styles.thumbnailCompact]}>
        <Image
          source={{ uri: video.thumbnailUrl }}
          style={styles.thumbnail}
          resizeMode="cover"
          accessibilityElementsHidden
        />
        <View style={styles.durationBadge} accessibilityElementsHidden>
          <Text style={styles.durationText}>{video.duration}</Text>
        </View>
        {video.isNew && (
          <View style={styles.newBadge} accessibilityElementsHidden>
            <Text style={styles.newBadgeText}>NEW</Text>
          </View>
        )}
      </View>

      <View style={[styles.info, isCompact && styles.infoCompact]}>
        <Text
          style={[styles.title, isFeatured && styles.titleFeatured]}
          numberOfLines={isCompact ? 2 : 2}
          accessibilityElementsHidden
        >
          {video.title}
        </Text>

        <Text style={styles.channel} numberOfLines={1} accessibilityElementsHidden>
          {video.channelName}
        </Text>

        <View style={styles.meta} accessibilityElementsHidden>
          <View style={[styles.difficultyBadge, { backgroundColor: difficulty.bg }]}>
            <Text style={[styles.difficultyText, { color: difficulty.text }]}>
              {video.difficulty}
            </Text>
          </View>
          <Text style={styles.wordCount}>
            {video.wordCount} words
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: Colors.shadowMedium,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    elevation: 3,
    width: 220,
  },
  cardFeatured: {
    width: 300,
  },
  cardCompact: {
    flexDirection: 'row',
    width: '100%',
    height: 88,
    alignItems: 'center',
  },
  cardPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  thumbnailContainer: {
    position: 'relative',
    height: 120,
    backgroundColor: Colors.surfaceElevated,
  },
  thumbnailFeatured: {
    height: 160,
  },
  thumbnailCompact: {
    width: 120,
    height: 88,
    flexShrink: 0,
    borderTopRightRadius: 0,
    borderBottomRightRadius: 0,
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  durationBadge: {
    position: 'absolute',
    bottom: 6,
    right: 6,
    backgroundColor: 'rgba(0,0,0,0.75)',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  durationText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '600',
  },
  newBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    backgroundColor: Colors.primary,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  newBadgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  info: {
    padding: 10,
    gap: 4,
  },
  infoCompact: {
    flex: 1,
    padding: 10,
  },
  title: {
    ...Typography.labelLarge,
    color: Colors.textPrimary,
  },
  titleFeatured: {
    ...Typography.h4,
  },
  channel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  difficultyBadge: {
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  difficultyText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  wordCount: {
    ...Typography.caption,
    color: Colors.textTertiary,
  },
});
