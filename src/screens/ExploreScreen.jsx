import { useNavigation, useIsFocused } from "@react-navigation/native";
import { MapPin, Plus, Search } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import ItemSmall from "../components/ItemSmall";
import supabase from "../lib/supabase";

const CATEGORIES = [
  { id: "all", label: "Semua" },
  { id: "Alam", label: "Alam" },
  { id: "Candi", label: "Candi" },
  { id: "Festival", label: "Festival" },
  { id: "Kuliner", label: "Kuliner" },
  { id: "Budaya", label: "Budaya" },
];

export default function ExploreScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  // ===== STATE: API Fetching & Data Management =====
  const [destinationData, setDestinationData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // ===== ANIMASI: Spring Animation untuk Category Chips =====
  // Ketika kategori dipilih, akan bounce effect
  const categoryScaleRef = useRef(new Animated.Value(1)).current;

  /**
   * ===== API: Fungsi untuk fetch destinasi dari Supabase =====
   */
  useEffect(() => {
    if (isFocused) {
      fetchDestinations();
    }
  }, [isFocused]);

  const fetchDestinations = async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Get user session to load bookmarks
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: bookmarks } = await supabase
          .from("bookmarks")
          .select("destination_id")
          .eq("user_id", user.id);

        if (bookmarks) {
          setBookmarkedIds(bookmarks.map(b => String(b.destination_id)));
        }
      }

      console.log("[ExploreScreen] Fetching destinations from Supabase...");
      const { data, error: dbError } = await supabase
        .from("destinations")
        .select("*")
        .order("id", { ascending: true });

      if (dbError) throw dbError;

      // Map back to camelCase format
      const formattedData = (data || []).map(item => ({
        id: String(item.id),
        title: item.title,
        category: item.category,
        image: item.image,
        description: item.description,
        openTime: item.open_time,
        price: item.price,
        rating: Number(item.rating),
        reviews: item.reviews_count,
        totalComments: item.total_comments,
      }));

      setDestinationData(formattedData || []);
    } catch (err) {
      console.error("[ExploreScreen] Error fetching destinations:", err.message);
      setError(err.message);
      setDestinationData([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredDestinations = useMemo(() => {
    let results = destinationData;

    if (selectedCategory !== "all") {
      results = results.filter((d) => d.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      results = results.filter((d) => d.title.toLowerCase().includes(searchQuery.toLowerCase()) || d.description.toLowerCase().includes(searchQuery.toLowerCase()));
    }

    return results;
  }, [searchQuery, selectedCategory, destinationData]);

  const toggleBookmark = async (id) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert("Gagal", "Anda harus masuk terlebih dahulu untuk menyimpan destinasi.");
        return;
      }

      const destIdNumeric = Number(id);
      const isBookmarked = bookmarkedIds.includes(String(id));

      if (isBookmarked) {
        // Remove bookmark
        const { error } = await supabase
          .from("bookmarks")
          .delete()
          .eq("user_id", user.id)
          .eq("destination_id", destIdNumeric);

        if (error) throw error;
        setBookmarkedIds(prev => prev.filter(bid => bid !== String(id)));
      } else {
        // Add bookmark
        const { error } = await supabase
          .from("bookmarks")
          .insert({
            user_id: user.id,
            destination_id: destIdNumeric
          });

        if (error) throw error;
        setBookmarkedIds(prev => [...prev, String(id)]);
      }
    } catch (err) {
      console.error("[ExploreScreen] Error toggling bookmark:", err.message);
      Alert.alert("Error", "Gagal memperbarui bookmark: " + err.message);
    }
  };

  // ===== ANIMASI: Handle Category Press dengan Spring Effect =====
  // Kategori akan bounce (scale) ketika diklik - OPTIMIZED
  const handleCategoryPress = (catId) => {
    Animated.sequence([
      Animated.timing(categoryScaleRef, {
        toValue: 1.08,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(categoryScaleRef, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();

    setSelectedCategory(catId);
  };

  // ===== LAYOUT LOGIC =====
  // Ketika user melakukan search (searchQuery tidak kosong):
  // - Search bar dan kategori di-LOCK (fixed di atas)
  // - Konten hasil search bisa di-scroll di bawah
  // Ketika belum search (searchQuery kosong):
  // - Tampilkan rekomendasi dengan scroll normal penuh

  const isSearching = searchQuery.trim().length > 0;

  const renderSearchHeader = () => (
    <>
      {/* Search Section dengan Add Button */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput style={styles.searchInput} placeholder="Cari destinasi..." placeholderTextColor={colors.textSecondary} value={searchQuery} onChangeText={setSearchQuery} />
        </View>
        <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate("AddBlog")} activeOpacity={0.7}>
          <Plus size={24} color={colors.white} strokeWidth={2.5} />
        </TouchableOpacity>
      </View>

      {/* Kategori */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kategori</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          {CATEGORIES.map((cat) => (
            <Animated.View
              key={cat.id}
              style={[
                {
                  transform: [
                    {
                      scale: selectedCategory === cat.id ? categoryScaleRef : 1,
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity style={[styles.categoryChip, selectedCategory === cat.id && styles.categoryChipActive]} onPress={() => handleCategoryPress(cat.id)}>
                <Text style={[styles.categoryChipText, selectedCategory === cat.id && styles.categoryChipTextActive]}>{cat.label}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      </View>
    </>
  );

  const renderContent = () => (
    <View style={styles.section}>
      {/* Tampilkan "X Hasil Ditemukan" hanya saat user melakukan search */}
      {isSearching && <Text style={styles.resultsTitle}>{filteredDestinations.length} Hasil Ditemukan</Text>}

      {filteredDestinations.length > 0 ? (
        <>
          {filteredDestinations.map((item) => (
            <ItemSmall key={item.id} item={item} isBookmarked={bookmarkedIds.includes(item.id)} onPress={() => toggleBookmark(item.id)} />
          ))}
        </>
      ) : isSearching ? (
        // Tampilkan empty state hanya saat searching tapi tidak ada hasil
        <View style={styles.emptyState}>
          <MapPin size={40} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>Tidak Ada Hasil</Text>
          <Text style={styles.emptyStateHint}>Coba ubah filter atau cari kata lain</Text>
        </View>
      ) : (
        // Tampilkan kosong saat belum search
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateHint}>Mulai cari destinasi favorit kamu</Text>
        </View>
      )}
      <View style={styles.spacer} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.layoutContainer}>
        {/* ===== FIXED HEADER =====  */}
        {/* Search bar + kategori SELALU di-lock (tidak scroll bersama konten) */}
        <View style={styles.fixedHeader}>{renderSearchHeader()}</View>

        {/* ===== SCROLLABLE CONTENT ===== */}
        {/* Konten bisa di-scroll, search bar & kategori tetap di atas */}
        <ScrollView style={styles.scrollableContent} showsVerticalScrollIndicator={false} bounces={false}>
          {/* ===== Loading Indicator saat fetch data =====*/}
          {isLoading && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={colors.primary} />
              <Text style={styles.loadingText}>Memuat destinasi...</Text>
            </View>
          )}

          {/* ===== Error Alert =====*/}
          {error && !isLoading && (
            <View style={styles.errorContainer}>
              <Text style={styles.errorText}>⚠️ Gagal memuat data: {error}</Text>
              <Text style={styles.errorSubtext}>Menampilkan data offline</Text>
            </View>
          )}

          {renderContent()}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  // ===== MAIN LAYOUT =====
  // Layout utama dengan fixed header + scrollable content
  layoutContainer: {
    flex: 1,
    flexDirection: "column",
  },
  container: {
    flex: 1,
  },
  // ===== FIXED HEADER =====
  // Search bar + kategori selalu di atas (tidak scroll)
  fixedHeader: {
    backgroundColor: colors.white,
    paddingBottom: 0,
  },
  // ===== SCROLLABLE CONTENT =====
  // Hanya konten hasil yang bisa scroll
  scrollableContent: {
    flex: 1,
    backgroundColor: colors.white,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 10,
    backgroundColor: colors.white,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  addButton: {
    backgroundColor: colors.primary,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    elevation: 3,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bgLight,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: "400",
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: colors.white,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 10,
    paddingHorizontal: 0,
  },
  categoryScroll: {
    flexGrow: 0,
    paddingHorizontal: 0,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.chipBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.chipText,
  },
  categoryChipTextActive: {
    color: colors.white,
  },
  resultsTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 12,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 8,
  },
  emptyStateText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
    marginTop: 8,
  },
  emptyStateHint: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  // ===== Loading State Styles =====
  loadingContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 40,
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  // ===== Error State Styles =====
  errorContainer: {
    backgroundColor: "#FEE2E2",
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginHorizontal: 16,
    marginVertical: 12,
    borderRadius: 8,
  },
  errorText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.danger,
    marginBottom: 4,
  },
  errorSubtext: {
    fontSize: 11,
    color: colors.textSecondary,
  },
  spacer: {
    height: 20,
  },
});
