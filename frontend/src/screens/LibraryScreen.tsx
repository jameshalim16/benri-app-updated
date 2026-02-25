import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  TextInput,
  ActivityIndicator,
  Alert,
  SafeAreaView,
  Dimensions,
  ScrollView,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { getLibrary, getGenres } from "../services/api";
import { VideoContext } from "../types";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;

const DIFFICULTY_LABELS: Record<number, string> = {
  1: "N5",
  2: "N4",
  3: "N3",
  4: "N2",
  5: "N1",
};

function difficultyLabel(score: number): string {
  const rounded = Math.round(score);
  return DIFFICULTY_LABELS[Math.max(1, Math.min(5, rounded))] ?? "N3";
}

function difficultyColor(score: number): string {
  if (score <= 1.5) return "#4CAF50";
  if (score <= 2.5) return "#8BC34A";
  if (score <= 3.5) return "#FFC107";
  if (score <= 4.5) return "#FF9800";
  return "#F44336";
}

interface VideoCardProps {
  video: VideoContext;
  onPress: () => void;
}

function VideoCard({ video, onPress }: VideoCardProps) {
  const label = difficultyLabel(video.difficulty_score ?? 0);
  const color = difficultyColor(video.difficulty_score ?? 0);

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.75}>
      <View style={styles.thumbnailWrapper}>
        {video.thumbnail ? (
          <Image
            source={{ uri: video.thumbnail }}
            style={styles.thumbnail}
            resizeMode="cover"
          />
        ) : (
          <View style={[styles.thumbnail, styles.thumbnailPlaceholder]}>
            <Text style={{ fontSize: 28 }}>🎌</Text>
          </View>
        )}
        {/* Difficulty badge */}
        <View style={[styles.diffBadge, { backgroundColor: color + "DD" }]}>
          <Text style={styles.diffBadgeText}>{label}</Text>
        </View>
        {/* Genre badge */}
        <View style={styles.genreBadge}>
          <Text style={styles.genreBadgeText}>{video.genre}</Text>
        </View>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle} numberOfLines={2}>
          {video.title}
        </Text>
        {video.channel && (
          <Text style={styles.cardChannel} numberOfLines={1}>
            {video.channel}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
}

export default function LibraryScreen() {
  const navigation = useNavigation<any>();
  const [videos, setVideos] = useState<VideoContext[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string | null>(null);
  const [genres, setGenres] = useState<{ id: string; label: string; icon: string }[]>([]);

  const fetchVideos = useCallback(async () => {
    setLoading(true);
    try {
      const [vids, genreList] = await Promise.all([
        getLibrary({ genre: selectedGenre ?? undefined }),
        genres.length === 0 ? getGenres() : Promise.resolve(genres),
      ]);
      setVideos(vids);
      if (genres.length === 0) setGenres(genreList);
    } catch (err) {
      Alert.alert("Error", "Could not load library. Is the backend running?");
    } finally {
      setLoading(false);
    }
  }, [selectedGenre]);

  useEffect(() => {
    fetchVideos();
  }, [fetchVideos]);

  const handleVideoPress = (video: VideoContext) => {
    // Navigate to Analyzer screen with pre-loaded video
    navigation.navigate("Analyzer", {
      youtubeId: video.youtube_id,
      preloaded: true,
    });
  };

  const filteredVideos = search.trim()
    ? videos.filter(
        (v) =>
          v.title.toLowerCase().includes(search.toLowerCase()) ||
          (v.channel ?? "").toLowerCase().includes(search.toLowerCase()) ||
          (v.tags ?? []).some((t) => t.toLowerCase().includes(search.toLowerCase()))
      )
    : videos;

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Library</Text>
        <Text style={styles.headerSub}>Curated immersion content</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchRow}>
        <Ionicons
          name="search-outline"
          size={18}
          color="#55558A"
          style={styles.searchIcon}
        />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Search videos, channels, tags…"
          placeholderTextColor="#444466"
          clearButtonMode="while-editing"
        />
      </View>

      {/* Genre filter chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.genreScroll}
        contentContainerStyle={styles.genreContent}
      >
        <TouchableOpacity
          style={[styles.genreChip, selectedGenre === null && styles.genreChipActive]}
          onPress={() => setSelectedGenre(null)}
        >
          <Text
            style={[styles.genreChipText, selectedGenre === null && styles.genreChipTextActive]}
          >
            All
          </Text>
        </TouchableOpacity>

        {genres.map((g) => (
          <TouchableOpacity
            key={g.id}
            style={[styles.genreChip, selectedGenre === g.id && styles.genreChipActive]}
            onPress={() => setSelectedGenre(selectedGenre === g.id ? null : g.id)}
          >
            <Text style={styles.genreIcon}>{g.icon}</Text>
            <Text
              style={[
                styles.genreChipText,
                selectedGenre === g.id && styles.genreChipTextActive,
              ]}
            >
              {g.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Video grid */}
      {loading ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#FF4D6D" />
        </View>
      ) : (
        <FlatList
          data={filteredVideos}
          keyExtractor={(item) => item.youtube_id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.gridRow}
          ListEmptyComponent={
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No videos found</Text>
            </View>
          }
          renderItem={({ item }) => (
            <VideoCard video={item} onPress={() => handleVideoPress(item)} />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#0D0D14" },
  header: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  headerTitle: { fontSize: 28, fontWeight: "800", color: "#FFFFFF", letterSpacing: -0.5 },
  headerSub: { fontSize: 14, color: "#7C7CAA", marginTop: 2 },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1A1A2E",
    marginHorizontal: 16,
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#2A2A3F",
  },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, color: "#EEEEFF", fontSize: 14, paddingVertical: 12 },

  genreScroll: { maxHeight: 44 },
  genreContent: { paddingHorizontal: 16, gap: 8, alignItems: "center" },
  genreChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#1A1A2E",
    borderWidth: 1,
    borderColor: "#2A2A3F",
    gap: 4,
  },
  genreChipActive: { backgroundColor: "#FF4D6D22", borderColor: "#FF4D6D" },
  genreIcon: { fontSize: 13 },
  genreChipText: { color: "#7C7CAA", fontSize: 13, fontWeight: "600" },
  genreChipTextActive: { color: "#FF4D6D" },

  grid: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 },
  gridRow: { gap: 16, marginBottom: 16 },

  card: {
    width: CARD_WIDTH,
    backgroundColor: "#12121F",
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#2A2A3F",
  },
  thumbnailWrapper: { position: "relative" },
  thumbnail: { width: "100%", height: CARD_WIDTH * 0.56, backgroundColor: "#1A1A2E" },
  thumbnailPlaceholder: { alignItems: "center", justifyContent: "center" },
  diffBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  diffBadgeText: { color: "#fff", fontSize: 11, fontWeight: "800" },
  genreBadge: {
    position: "absolute",
    bottom: 8,
    left: 8,
    backgroundColor: "#00000099",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  genreBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "600" },

  cardBody: { padding: 10 },
  cardTitle: { fontSize: 13, color: "#DDDDEE", fontWeight: "600", lineHeight: 18, marginBottom: 4 },
  cardChannel: { fontSize: 11, color: "#7C7CAA" },

  loadingBox: { flex: 1, alignItems: "center", justifyContent: "center" },
  emptyBox: { flex: 1, alignItems: "center", paddingTop: 60 },
  emptyText: { color: "#555577", fontSize: 15 },
});
