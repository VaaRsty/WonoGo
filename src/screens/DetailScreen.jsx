import { useNavigation } from "@react-navigation/native";
import { Image } from "expo-image";
import { Bookmark, ChevronLeft, Clock, MapPin, Share2, Star, Ticket } from "lucide-react-native";
import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, ActivityIndicator, Dimensions, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import ReviewCard from "../components/ReviewCard";
import { destinations } from "../data/destinations";
import { reviews } from "../data/reviews";

const { width: screenWidth } = Dimensions.get("window");

/**
 * DetailScreen - Halaman detail destinasi
 * Menerima destinationId melalui route.params
 * Menampilkan informasi lengkap tentang destinasi wisata
 */
export default function DetailScreen({ route }) {
  // Hook navigasi untuk berpindah antar screen
  const navigation = useNavigation();

  const [isSaved, setIsSaved] = useState(false);

  // ===== STATE: API Fetching untuk Detail Destinasi =====
  const [detailDestination, setDetailDestination] = useState({});
  const [destinationReviews, setDestinationReviews] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // ===== API: Fetch detail destinasi dari MockAPI berdasarkan ID =====
  useEffect(() => {
    const fetchDestinationDetail = async () => {
      try {
        setIsLoading(true);
        setError(null);

        let id = route?.params?.destinationId;
        if (!id) {
          throw new Error('Destination ID tidak ditemukan');
        }

        console.log('[DetailScreen] Fetching destination with ID:', id);

        // ===== NORMALIZE ID: Extract numeric ID dari "blog-1" format =====
        // Mock data format: "blog-1", "blog-2"
        // API format: "1", "2"
        let apiId = id;
        if (typeof id === 'string' && id.includes('-')) {
          // Extract dari "blog-1" → "1"
          apiId = id.split('-')[1];
          console.log('[DetailScreen] Normalized ID format:', id, '→', apiId);
        }

        // GET request ke MockAPI
        const response = await fetch(
          `https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/${apiId}`
        );

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status} - Destination tidak ditemukan di API`);
        }

        const data = await response.json();
        console.log('[DetailScreen] API Response:', data);
        setDetailDestination(data);

        // TODO: Fetch reviews khusus untuk destinasi ini
        // const reviewsResponse = await fetch(
        //   `https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/${apiId}/reviews`
        // );
        // const reviewsData = await reviewsResponse.json();
        // setDestinationReviews(reviewsData);

      } catch (err) {
        console.error('[DetailScreen] Error fetching destination detail:', err);
        setError(err.message);

        // Fallback ke mock data jika API error
        const id = route?.params?.destinationId;
        console.log('[DetailScreen] Menggunakan fallback data untuk ID:', id);
        
        // Cari berdasarkan ID yang sesuai
        let found = destinations.find((dest) => dest.id === id);
        
        // Jika tidak ditemukan dengan exact match, coba cari berdasarkan regex
        if (!found) {
          // Coba match "blog-1" dengan numeric index
          const numericMatch = id?.toString().match(/\d+/);
          if (numericMatch) {
            const numIndex = parseInt(numericMatch[0]);
            found = destinations[numIndex - 1]; // MockAPI biasanya start dari 1
          }
        }
        
        setDetailDestination(found || destinations[0] || {});
        
        // Set reviews dari mock data
        if (found?.id) {
          setDestinationReviews(reviews[found.id] || []);
        } else {
          setDestinationReviews([]);
        }
      } finally {
        setIsLoading(false);
      }
    };

    fetchDestinationDetail();
  }, [route?.params?.destinationId]);
  // Menggunakan useRef agar Animated.Value tetap stabil dan tidak memicu re-render
  const scrollY = useRef(new Animated.Value(0)).current;

  // ===== ANIMASI: Opacity untuk efek fade-in saat halaman pertama kali dibuka =====
  // Ini akan dijalankan saat component mount menggunakan useEffect
  const fadeInOpacity = useRef(new Animated.Value(0)).current;

  // ===== ANIMASI: Hitung posisi header berdasarkan scroll =====
  // Header akan bergeser ke atas ketika pengguna scroll ke bawah
  const headerTranslateY = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, -80], // Header bergeser ke atas (-80) saat scroll mencapai 100
    extrapolate: "clamp",
  });

  // ===== ANIMASI: Hitung posisi bottom bar berdasarkan scroll =====
  // Bottom bar akan bergeser ke bawah ketika pengguna scroll ke bawah
  const bottomBarTranslateY = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 80], // Bottom bar bergeser ke bawah (80) saat scroll mencapai 100
    extrapolate: "clamp",
  });

  // ===== ANIMASI: Parallax Scroll untuk Hero Image =====
  // Hero image bergerak lebih lambat dari konten (depth effect)
  // Saat user scroll ke bawah, image tetap lebih visible (slower movement)
  const parallaxTranslateY = scrollY.interpolate({
    inputRange: [0, 150], // Kurangi dari 200 ke 150 (lebih responsive)
    outputRange: [0, -50], // Kurangi dari -60 ke -50 (lebih subtle)
    extrapolate: "clamp",
  });

  // ===== ANIMASI: Jalankan fade-in animation saat component mount =====
  // Menggunakan Animated.timing untuk smooth fade-in effect - OPTIMIZED
  useEffect(() => {
    Animated.timing(fadeInOpacity, {
      toValue: 1,
      duration: 400, // Kurangi dari 600ms ke 400ms (lebih responsive)
      useNativeDriver: true,
    }).start();
  }, [fadeInOpacity]);

  /**
   * toggleSave - Fungsi untuk toggle state bookmark
   */
  const toggleSave = () => {
    setIsSaved((prev) => !prev);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      {/* ===== Loading State ===== */}
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Memuat detail destinasi...</Text>
        </View>
      )}

      {/* ===== Error State ===== */}
      {error && !isLoading && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>⚠️ Error: {error}</Text>
          <Text style={styles.errorSubtext}>Menampilkan data dari cache</Text>
        </View>
      )}

      {/* ===== Content - Hanya tampil jika tidak loading ===== */}
      {!isLoading && (
      <Animated.ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        // ===== ANIMASI: Tangkap posisi scroll vertikal =====
        // Menggunakan Animated.event untuk mengirimkan nilai scroll ke scrollY
        // nativeDriver: true memindahkan kalkulasi ke GPU untuk performa lebih baik
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16} // Kirim event setiap 16ms untuk smooth animation
      >
        {/* Gambar Lokasi Penuh di Atas */}
        {/* ===== ANIMASI: Parallax Scroll Effect ===== */}
        {/* Hero image bergerak lebih lambat saat scroll (depth effect) */}
        <Animated.View
          style={[
            {
              opacity: fadeInOpacity, // Terapkan fade-in effect pada gambar
              transform: [{ translateY: parallaxTranslateY }], // Parallax effect
            },
          ]}
        >
          <Image source={detailDestination.image} style={styles.heroImage} contentFit="cover" />
        </Animated.View>

        {/* ===== ANIMASI: Animated View untuk Header yang bergerak ke atas ===== */}
        {/* Header akan hilang saat pengguna membaca konten dengan scroll ke bawah */}
        <Animated.View
          style={[
            styles.headerOverlay,
            {
              // Terapkan transform translateY berdasarkan interpolasi scrollY
              transform: [{ translateY: headerTranslateY }],
            },
          ]}
        >
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.white} strokeWidth={3} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.shareButton}>
            <Share2 size={20} color={colors.white} />
          </TouchableOpacity>
        </Animated.View>

        {/* Container Konten Utama */}
        <View style={styles.contentContainer}>
          {/* Judul dan Rating sebaris - flexDirection: 'row' dengan justifyContent: 'space-between' */}
          <View style={styles.titleRow}>
            <View style={styles.titleColumn}>
              <Text style={styles.category}>{detailDestination.category}</Text>
              <Text style={styles.title}>{detailDestination.title}</Text>
            </View>
            <TouchableOpacity style={styles.bookmarkButton} onPress={toggleSave}>
              <Bookmark size={24} color={isSaved ? colors.primary : colors.textSecondary} fill={isSaved ? colors.primary : "none"} />
            </TouchableOpacity>
          </View>

          {/* Rating dan Reviews */}
          {(detailDestination.rating || detailDestination.reviews) && (
            <View style={styles.ratingContainer}>
              <View style={styles.ratingBox}>
                <View style={styles.ratingRow}>
                  <Star size={16} color={colors.accent} fill={colors.accent} />
                  <Text style={styles.ratingValue}>{detailDestination.rating || "N/A"}</Text>
                </View>
                <Text style={styles.reviewCount}>({detailDestination.reviews || 0} ulasan)</Text>
              </View>
            </View>
          )}

          {/* Lokasi */}
          {detailDestination.location && (
            <View style={styles.metaItem}>
              <MapPin size={18} color={colors.primary} />
              <Text style={styles.metaText}>{detailDestination.location}</Text>
            </View>
          )}

          {/* Info Jam Operasional dan Harga Tiket - flexDirection: 'row' */}
          <View style={styles.infoRow}>
            <View style={styles.infoBox}>
              <Clock size={18} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Jam Operasional</Text>
                <Text style={styles.infoValue}>{detailDestination.openTime}</Text>
              </View>
            </View>
            <View style={styles.infoBox}>
              <Ticket size={18} color={colors.primary} />
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Harga Tiket</Text>
                <Text style={styles.infoValue}>{detailDestination.price}</Text>
              </View>
            </View>
          </View>

          {/* Deskripsi Lengkap */}
          <View style={styles.descriptionSection}>
            <Text style={styles.sectionTitle}>Tentang Destinasi</Text>
            <Text style={styles.descriptionText}>{detailDestination.description}</Text>
          </View>

          {/* Informasi Tambahan */}
          {(detailDestination.bestTime || detailDestination.difficulty) && (
            <View style={styles.additionalInfoSection}>
              {detailDestination.bestTime && (
                <View style={styles.infoItem}>
                  <Text style={styles.infoItemLabel}>Waktu Terbaik Berkunjung</Text>
                  <Text style={styles.infoItemValue}>{detailDestination.bestTime}</Text>
                </View>
              )}
              {detailDestination.difficulty && (
                <View style={styles.infoItem}>
                  <Text style={styles.infoItemLabel}>Tingkat Kesulitan</Text>
                  <Text style={styles.infoItemValue}>{detailDestination.difficulty}</Text>
                </View>
              )}
            </View>
          )}

          {/* Fasilitas Tersedia */}
          {detailDestination.amenities && detailDestination.amenities.length > 0 && (
            <View style={styles.facilitiesSection}>
              <Text style={styles.sectionTitle}>Fasilitas Tersedia</Text>
              <View style={styles.facilitiesGrid}>
                {detailDestination.amenities.map((amenity, index) => (
                  <View key={index} style={styles.facilityChip}>
                    <Text style={styles.facilityText}>{amenity}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Reviews Section */}
          {reviews[detailDestination.id] && reviews[detailDestination.id].length > 0 && (
            <View style={styles.reviewsSection}>
              <View style={styles.reviewsHeader}>
                <Text style={styles.sectionTitle}>Ulasan Pengunjung</Text>
                <Text style={styles.reviewsCount}>{reviews[detailDestination.id].length}</Text>
              </View>

              {reviews[detailDestination.id].map((review) => (
                <ReviewCard key={review.id} review={review} />
              ))}
            </View>
          )}

          {/* Spacer untuk bottom button */}
          <View style={styles.spacer} />
        </View>
      </Animated.ScrollView>
      )}

      {/* ===== ANIMASI: Animated View untuk Bottom Bar yang bergerak ke bawah ===== */}
      {/* Bottom bar akan hilang saat pengguna membaca konten dengan scroll ke bawah */}
      {!isLoading && (
      <Animated.View
        style={[
          styles.floatingButtonContainer,
          {
            // Terapkan transform translateY berdasarkan interpolasi scrollY
            transform: [{ translateY: bottomBarTranslateY }],
          },
        ]}
      >
        {/* Tulis Review Button - Full Width */}
        <TouchableOpacity style={styles.reviewButton} onPress={() => navigation.navigate("AddReview")} activeOpacity={0.8}>
          <Text style={styles.reviewButtonText}>Tulis Review</Text>
        </TouchableOpacity>
      </Animated.View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Menetapkan area aman untuk seluruh screen detail.
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  // ===== Loading Container =====
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgLight,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textSecondary,
    fontFamily: 'Poppins-Regular',
  },
  // ===== Error Container =====
  errorContainer: {
    padding: 16,
    backgroundColor: '#FFEBEE',
    borderRadius: 8,
    margin: 16,
    marginTop: 12,
  },
  errorText: {
    color: '#C62828',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
    fontFamily: 'Poppins-SemiBold',
  },
  errorSubtext: {
    color: '#E53935',
    fontSize: 12,
    fontFamily: 'Poppins-Regular',
  },
  // Kontainer utama dengan scroll capabilities.
  container: {
    flex: 1,
  },
  // Gambar hero penuh width dan height fixed.
  heroImage: {
    width: screenWidth,
    height: 280,
  },
  // Header overlay di atas gambar dengan flexDirection: 'row' dan justifyContent: 'space-between'.
  headerOverlay: {
    position: "absolute",
    top: 12,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 10,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.white,
    justifyContent: "center",
    alignItems: "center",
    elevation: 4,
  },
  backButton: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  shareButton: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  backText: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.white,
    textShadowColor: "rgba(0, 0, 0, 0.8)",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 3,
  },
  // Kontainer konten dengan padding konsisten.
  contentContainer: {
    backgroundColor: colors.bgLight,
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  // Baris judul menggunakan flexDirection: 'row' dengan justifyContent: 'space-between'
  // untuk memposisikan judul di kiri dan bookmark button di kanan.
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
    gap: 12,
  },
  titleColumn: {
    flex: 1,
  },
  category: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primary,
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    lineHeight: 24,
  },
  bookmarkButton: {
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  // Rating container untuk menampilkan star dan jumlah review.
  ratingContainer: {
    marginBottom: 16,
  },
  ratingBox: {
    backgroundColor: colors.ratingBg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  ratingValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  reviewCount: {
    fontSize: 12,
    color: colors.textSecondary,
    marginLeft: 4,
  },
  // Meta item untuk lokasi dengan ikon dan text.
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  metaText: {
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: "500",
    flex: 1,
  },
  // Info row menggunakan flexDirection: 'row' dengan justifyContent: 'space-between'
  // untuk menampilkan jam operasional dan harga tiket menyamping.
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 16,
  },
  // Setiap info box menggunakan flex: 0.48 dan flexDirection: 'row' dengan alignItems: 'center'.
  infoBox: {
    flex: 0.48,
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
    marginTop: 2,
  },
  // Deskripsi section dengan judul dan text panjang.
  descriptionSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  descriptionText: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 20,
    fontWeight: "400",
  },
  // Informasi tambahan dengan dua item side-by-side.
  additionalInfoSection: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  infoItem: {
    flex: 0.5,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  infoItemLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: "500",
    marginBottom: 4,
  },
  infoItemValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  // Fasilitas section dengan grid wrap.
  facilitiesSection: {
    marginBottom: 16,
  },
  facilitiesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  facilityChip: {
    backgroundColor: colors.chipBg,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  facilityText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.chipText,
  },
  // Reviews section dengan list ulasan
  reviewsSection: {
    marginBottom: 16,
  },
  reviewsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  reviewsCount: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.accent,
    backgroundColor: colors.accentLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  // Spacer untuk mengakomodasi floating button di bawah.
  spacer: {
    height: 80,
  },
  // Floating button container yang menempel di bawah screen.
  floatingButtonContainer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: "row",
    gap: 12,
  },
  // Tombol "Tulis Review" di bottom bar (full width).
  reviewButton: {
    flex: 1,
    backgroundColor: colors.accent,
    paddingVertical: 14,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  reviewButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
});
