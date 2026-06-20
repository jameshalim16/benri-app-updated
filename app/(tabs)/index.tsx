import { useState, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  RefreshControl,
  Alert,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import {
  MOCK_VIDEOS,
  MOCK_DUE_CARDS,
  CATEGORIES,
  type Video,
  type Category,
} from '../../constants/MockData';
import { VideoCard } from '../../components/VideoCard';
import { ReviewWidget } from '../../components/ReviewWidget';
import { CategoryFilter } from '../../components/CategoryFilter';
import { ImportSheet } from '../../components/ImportSheet';

const STREAK_DAYS = 7;
const JLPT_LEVEL = 'N5';

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [importVisible, setImportVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const featuredVideos = MOCK_VIDEOS.filter((v) => v.isFeatured);
  const filteredVideos = MOCK_VIDEOS.filter((v) => {
    if (selectedCategory === 'All') return true;
    if (selectedCategory === 'Beginner') return v.difficulty === 'Beginner';
    if (selectedCategory === 'Intermediate') return v.difficulty === 'Intermediate';
    if (selectedCategory === 'Advanced') return v.difficulty === 'Advanced';
    return v.category === selectedCategory;
  });

  const handleVideoPress = useCallback((video: Video) => {
    router.push({ pathname: '/video/[id]', params: { id: video.id } });
  }, [router]);

  const handleStartReview = useCallback(() => {
    router.push('/review');
  }, [router]);

  const handleImport = useCallback((url: string) => {
    Alert.alert(
      'Generating Captions',
      'Your video is being processed. This usually takes 10–30 seconds.',
      [{ text: 'OK' }],
    );
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  }, []);

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerLogo} accessibilityRole="header" accessibilityLabel="Benri app">
            便利
          </Text>
          <Text style={styles.headerSubtitle}>Benri</Text>
        </View>
        <View style={styles.headerRight}>
          <View
            style={styles.jlptBadge}
            accessibilityLabel={`Current JLPT level: ${JLPT_LEVEL}`}
          >
            <Text style={styles.jlptText}>{JLPT_LEVEL}</Text>
          </View>
          <Pressable
            style={styles.notifButton}
            accessibilityRole="button"
            accessibilityLabel="Notifications"
            accessibilityHint="View your notifications"
          >
            <Text style={styles.notifIcon}>🔔</Text>
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={Colors.primary}
            accessibilityLabel="Pull to refresh content"
          />
        }
      >
        {/* Greeting */}
        <View style={styles.greetingRow}>
          <Text style={styles.greeting}>Good morning 👋</Text>
          <Text style={styles.greetingDate}>
            {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
          </Text>
        </View>

        {/* Review Widget */}
        <View style={styles.section}>
          <ReviewWidget
            dueCount={MOCK_DUE_CARDS.length}
            streak={STREAK_DAYS}
            onStartReview={handleStartReview}
          />
        </View>

        {/* Featured Videos */}
        {featuredVideos.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle} accessibilityRole="header">
                Featured
              </Text>
              <Pressable
                onPress={() => router.push('/library')}
                accessibilityRole="link"
                accessibilityLabel="See all featured videos"
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.seeAll}>See all</Text>
              </Pressable>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.horizontalList}
              decelerationRate="fast"
              snapToAlignment="start"
              accessibilityLabel="Featured videos"
            >
              {featuredVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onPress={handleVideoPress}
                  variant="featured"
                />
              ))}
            </ScrollView>
          </View>
        )}

        {/* Import CTA */}
        <Pressable
          style={({ pressed }) => [styles.importCta, pressed && styles.importCtaPressed]}
          onPress={() => setImportVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Import a YouTube video"
          accessibilityHint="Paste a YouTube URL to generate bilingual captions and study the video"
        >
          <View style={styles.importCtaLeft}>
            <Text style={styles.importCtaIcon} accessibilityElementsHidden>▶️</Text>
            <View>
              <Text style={styles.importCtaTitle}>Import any YouTube video</Text>
              <Text style={styles.importCtaSubtitle}>Auto-generate EN/JP captions in seconds</Text>
            </View>
          </View>
          <Text style={styles.importCtaArrow} accessibilityElementsHidden>＋</Text>
        </Pressable>

        {/* Browse Library */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle} accessibilityRole="header">
              Browse Library
            </Text>
            <Text style={styles.videoCount} accessibilityLabel={`${filteredVideos.length} videos`}>
              {filteredVideos.length} videos
            </Text>
          </View>

          {/* Category Filter */}
          <View style={styles.categoryContainer}>
            <CategoryFilter
              categories={CATEGORIES}
              selected={selectedCategory}
              onSelect={setSelectedCategory}
            />
          </View>

          {/* Video Grid */}
          {filteredVideos.length > 0 ? (
            <View style={styles.videoList}>
              {filteredVideos.map((video) => (
                <VideoCard
                  key={video.id}
                  video={video}
                  onPress={handleVideoPress}
                  variant="compact"
                />
              ))}
            </View>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon} accessibilityElementsHidden>📭</Text>
              <Text style={styles.emptyTitle}>No videos in this category</Text>
              <Text style={styles.emptySubtitle}>Check back later for new additions</Text>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Import Button */}
      <Pressable
        style={({ pressed }) => [
          styles.fab,
          { bottom: insets.bottom + (Platform.OS === 'ios' ? 96 : 76) },
          pressed && styles.fabPressed,
        ]}
        onPress={() => setImportVisible(true)}
        accessibilityRole="button"
        accessibilityLabel="Import YouTube video"
        accessibilityHint="Opens the YouTube URL import sheet"
      >
        <Text style={styles.fabText} accessibilityElementsHidden>＋</Text>
      </Pressable>

      {/* Import Sheet */}
      <ImportSheet
        visible={importVisible}
        onClose={() => setImportVisible(false)}
        onImport={handleImport}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: Colors.background,
  },
  headerLogo: {
    fontSize: 28,
    fontWeight: '700',
    color: Colors.primary,
    lineHeight: 34,
  },
  headerSubtitle: {
    ...Typography.labelSmall,
    color: Colors.textSecondary,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  jlptBadge: {
    backgroundColor: Colors.primaryLight,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  jlptText: {
    ...Typography.labelMedium,
    color: Colors.primary,
  },
  notifButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
  },
  notifIcon: {
    fontSize: 18,
  },

  // Scroll
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 4,
    gap: 4,
  },

  // Greeting
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 8,
  },
  greeting: {
    ...Typography.h3,
    color: Colors.textPrimary,
  },
  greetingDate: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },

  // Sections
  section: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...Typography.h4,
    color: Colors.textPrimary,
  },
  seeAll: {
    ...Typography.labelMedium,
    color: Colors.primary,
  },
  videoCount: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },

  // Horizontal list
  horizontalList: {
    gap: 12,
    paddingRight: 4,
  },

  // Category
  categoryContainer: {
    marginHorizontal: -20,
  },

  // Video list (vertical compact)
  videoList: {
    gap: 10,
  },

  // Import CTA
  importCta: {
    marginHorizontal: 20,
    marginVertical: 8,
    backgroundColor: Colors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  importCtaPressed: {
    opacity: 0.8,
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  importCtaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  importCtaIcon: {
    fontSize: 24,
  },
  importCtaTitle: {
    ...Typography.labelLarge,
    color: Colors.textPrimary,
  },
  importCtaSubtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  importCtaArrow: {
    fontSize: 22,
    color: Colors.primary,
    fontWeight: '300',
  },

  // Empty state
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 40,
  },
  emptyTitle: {
    ...Typography.h4,
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
  },

  // FAB
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  fabPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.95 }],
  },
  fabText: {
    fontSize: 28,
    color: '#FFFFFF',
    fontWeight: '300',
    lineHeight: 32,
    marginTop: -2,
  },
});
