import { Cloud, Plus } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Animated, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";

import { colors } from "../../assets/theme";
import ItemSmall from "../components/ItemSmall";
import ListBlog from "../components/ListBlog";
import ListHorizontal from "../components/ListHorizontal";
import { destinations } from "../data/destinations";
import { profileData } from "../data/profiledata";

const CATEGORIES = [
  { id: "all", label: "Semua" },
  { id: "Alam", label: "Alam" },
  { id: "Candi", label: "Candi" },
  { id: "Festival", label: "Festival" },
  { id: "Kuliner", label: "Kuliner" },
  { id: "Budaya", label: "Budaya" },
];

const WEATHER_TEMP = 22;

export default function HomeScreen() {
  const navigation = useNavigation();
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("all");

  // ===== STATE: API Fetching & Data Management =====
  const [destinationData, setDestinationData] = useState([]);
  const [festivalData, setFestivalData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // ===== ANIMASI: Spring Animation untuk Kategori Cards =====
  const categoryScaleRef = useRef(new Animated.Value(1)).current;

  /**
   * ===== API: Fungsi untuk fetch destinasi dari server =====
   * Method: GET
   * Endpoint: /api/destinations
   * Melakukan:
   * - Set loading state
   * - Fetch data dari server
   * - Parse JSON response
   * - Update state dengan data destinasi & festival
   * - Handle error dengan try-catch
   */
  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        setIsLoading(true);
        setError(null);

        console.log('[HomeScreen] Fetching destinations from API...');

        // ===== GET Request untuk mengambil semua destinasi =====
        const response = await fetch('https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs');

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status} - Gagal fetch API`);
        }

        const data = await response.json();
        console.log('[HomeScreen] API Response received:', data.length, 'items');
        setDestinationData(data || []);

        // Filter festival dari data yang diterima
        const festivalFiltered = data.filter((d) => d.category === "Festival");
        setFestivalData(festivalFiltered);
      } catch (err) {
        console.error("[HomeScreen] Error fetching destinations:", err.message);
        setError(err.message);

        // Fallback ke mock data jika API gagal
        console.log('[HomeScreen] Menggunakan mock data sebagai fallback');
        setDestinationData(destinations);
        setFestivalData(destinations.filter((d) => d.category === "Festival"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchDestinations();
  }, []);

  const filteredDestinations = useMemo(() => {
    if (selectedCategory === "all") {
      return destinationData.length > 0 ? destinationData : destinations;
    }
    const dataToUse = destinationData.length > 0 ? destinationData : destinations;
    return dataToUse.filter((dest) => dest.category === selectedCategory);
  }, [selectedCategory, destinationData]);

  const featuredDestinations = useMemo(() => {
    const dataToUse = destinationData.length > 0 ? destinationData : destinations;
    return dataToUse.slice(0, 5);
  }, [destinationData]);

  const festivals = useMemo(() => {
    return festivalData.length > 0 ? festivalData : destinations.filter((d) => d.category === "Festival");
  }, [festivalData]);

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) => (prev.includes(id) ? prev.filter((bid) => bid !== id) : [...prev, id]));
  };

  // ===== ANIMASI: Handle Category Press dengan Spring Effect =====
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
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

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingLabel}>Selamat Datang</Text>
            <Text style={styles.greetingName}>{profileData.name}</Text>
          </View>
          <View style={styles.headerRightContainer}>
            <TouchableOpacity
              style={styles.addButton}
              onPress={() => navigation.navigate('AddBlog')}
              activeOpacity={0.7}
            >
              <Plus size={24} color={colors.white} strokeWidth={2.5} />
            </TouchableOpacity>
            <View style={styles.weatherContainer}>
              <Cloud size={20} color={colors.primary} />
              <Text style={styles.weatherTemp}>{WEATHER_TEMP}°C</Text>
            </View>
          </View>
        </View>

        {/* Destinasi Sorotan */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Destinasi Sorotan</Text>
          <View style={styles.horizontalListContainer}>
            <ListHorizontal data={featuredDestinations} bookmarkedIds={bookmarkedIds} onToggleBookmark={toggleBookmark} />
          </View>
        </View>

        {/* Event Budaya */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Event Budaya</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllLink}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          {festivals.map((item) => (
            <ItemSmall key={item.id} item={item} isBookmarked={bookmarkedIds.includes(item.id)} onPress={() => toggleBookmark(item.id)} />
          ))}
        </View>

        {/* Kategori */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jelajahi Kategori</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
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
                <TouchableOpacity style={[styles.categoryCard, selectedCategory === cat.id && styles.categoryCardActive]} onPress={() => handleCategoryPress(cat.id)}>
                  <Text style={[styles.categoryText, selectedCategory === cat.id && styles.categoryTextActive]}>{cat.label}</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </ScrollView>
        </View>

        {/* Blog & Berita */}
        <View style={styles.section}>
          <ListBlog />
        </View>

        <View style={styles.spacer} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  greetingLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "400",
    marginBottom: 2,
  },
  greetingName: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  headerRightContainer: {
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
  weatherContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  weatherTemp: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  seeAllLink: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "600",
  },
  horizontalListContainer: {
    marginHorizontal: -16,
  },
  categoryContainer: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  categoryCard: {
    minWidth: 75,
    minHeight: 38,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 10,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryCardActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textPrimary,
    textAlign: "center",
  },
  categoryTextActive: {
    color: colors.white,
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
