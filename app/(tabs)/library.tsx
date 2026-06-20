import { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  StyleSheet,
  Pressable,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { MOCK_VIDEOS, CATEGORIES, type Video, type Category } from '../../constants/MockData';
import { VideoCard } from '../../components/VideoCard';
import { CategoryFilter } from '../../components/CategoryFilter';
import { ImportSheet } from '../../components/ImportSheet';

export default function LibraryScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [importVisible, setImportVisible] = useState(false);

  const filtered = MOCK_VIDEOS.filter((v) => {
    const matchSearch =
      !search.trim() ||
      v.title.toLowerCase().includes(search.toLowerCase()) ||
      v.channelName.toLowerCase().includes(search.toLowerCase());

    const matchCategory =
      selectedCategory === 'All' ||
      selectedCategory === v.difficulty ||
      v.category === selectedCategory;

    return matchSearch && matchCategory;
  });

  const handleVideoPress = useCallback(
    (video: Video) => router.push({ pathname: '/video/[id]', params: { id: video.id } }),
    [router],
  );

  return (
    <View style={[styles.root, { paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title} accessibilityRole="header">Library</Text>
        <Pressable
          style={styles.importButton}
          onPress={() => setImportVisible(true)}
          accessibilityRole="button"
          accessibilityLabel="Import YouTube video"
        >
          <Text style={styles.importButtonText}>＋ Import</Text>
        </Pressable>
      </View>

      {/* Search */}
      <View style={styles.searchContainer}>
        <Text style={styles.searchIcon} accessibilityElementsHidden>🔍</Text>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search videos or channels..."
          placeholderTextColor={Colors.textTertiary}
          style={styles.searchInput}
          returnKeyType="search"
          clearButtonMode="while-editing"
          accessibilityLabel="Search videos"
          accessibilityHint="Search by video title or channel name"
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Category Filter */}
      <View style={styles.filterContainer}>
        <CategoryFilter
          categories={CATEGORIES}
          selected={selectedCategory}
          onSelect={setSelectedCategory}
        />
      </View>

      {/* Results count */}
      <Text style={styles.resultsCount} accessibilityLiveRegion="polite">
        {filtered.length} video{filtered.length !== 1 ? 's' : ''}
        {search ? ` for "${search}"` : ''}
      </Text>

      {/* Video List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.cardWrapper}>
            <VideoCard video={item} onPress={handleVideoPress} variant="compact" />
          </View>
        )}
        contentContainerStyle={[
          styles.list,
          { paddingBottom: insets.bottom + 100 },
        ]}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyIcon} accessibilityElementsHidden>📭</Text>
            <Text style={styles.emptyTitle}>No videos found</Text>
            <Text style={styles.emptySubtitle}>
              {search ? 'Try a different search term' : 'Import a YouTube video to get started'}
            </Text>
          </View>
        }
        accessibilityLabel="Video library"
      />

      <ImportSheet
        visible={importVisible}
        onClose={() => setImportVisible(false)}
        onImport={() => {}}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  title: {
    ...Typography.h2,
    color: Colors.textPrimary,
  },
  importButton: {
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  importButtonText: {
    ...Typography.labelMedium,
    color: Colors.textOnPrimary,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    height: 44,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 8,
    marginBottom: 8,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    ...Typography.bodyMedium,
    color: Colors.textPrimary,
    height: '100%',
  },
  filterContainer: {
    marginBottom: 8,
  },
  resultsCount: {
    ...Typography.caption,
    color: Colors.textSecondary,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  list: {
    paddingHorizontal: 16,
    gap: 10,
  },
  cardWrapper: {},
  empty: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 8,
  },
  emptyIcon: {
    fontSize: 48,
  },
  emptyTitle: {
    ...Typography.h4,
    color: Colors.textSecondary,
  },
  emptySubtitle: {
    ...Typography.bodySmall,
    color: Colors.textTertiary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
