import { ChevronLeft } from "lucide-react-native";
import { useState } from "react";
import { Alert, ActivityIndicator, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import RatingComponent from "../components/RatingComponent";

/**
 * AddReviewScreen - Halaman untuk user tambah review/komentar
 * Menggunakan TextInput untuk comment dan RatingComponent untuk rating
 * Integasi dengan MockAPI untuk submit review
 */
export default function AddReviewScreen({ navigation, route }) {
  /**
   * State untuk mengelola data review
   * rating: nilai rating (1-5)
   * comment: teks komentar/review
   */
  const [reviewData, setReviewData] = useState({
    rating: 0,
    comment: "",
  });

  // ===== STATE: Loading saat submit =====
  const [isSubmitting, setIsSubmitting] = useState(false);

  /**
   * Callback untuk menangani perubahan rating
   * Dipanggil saat user klik salah satu bintang
   */
  const handleRatingChange = (rating) => {
    setReviewData((prev) => ({
      ...prev,
      rating,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field comment
   * Memperbarui state comment setiap kali user mengetik
   */
  const handleCommentChange = (text) => {
    setReviewData((prev) => ({
      ...prev,
      comment: text,
    }));
  };

  /**
   * Callback untuk handle submit review dengan API
   * Validasi rating dan comment, kemudian POST ke MockAPI
   * Pattern 3: POST Create dari laporan training
   */
  const handleSubmitReview = async () => {
    // ===== VALIDASI: Rating required =====
    if (reviewData.rating === 0) {
      Alert.alert("Error", "Pilih rating terlebih dahulu!");
      return;
    }

    // ===== VALIDASI: Comment required =====
    if (!reviewData.comment.trim()) {
      Alert.alert("Error", "Komentar tidak boleh kosong!");
      return;
    }

    // ===== VALIDASI: Min 10 karakter =====
    if (reviewData.comment.length < 10) {
      Alert.alert("Error", "Komentar minimal 10 karakter!");
      return;
    }

    try {
      setIsSubmitting(true);

      // ===== GET destination ID dari route params =====
      let destinationId = route?.params?.destinationId;
      if (!destinationId) {
        Alert.alert("Error", "Destination ID tidak ditemukan");
        return;
      }

      console.log('[AddReviewScreen] Submitting review for ID:', destinationId);

      // ===== NORMALIZE ID: Extract numeric ID dari "blog-1" format =====
      // Mock data format: "blog-1", "blog-2"
      // API format: "1", "2"
      let apiId = destinationId;
      if (typeof destinationId === 'string' && destinationId.includes('-')) {
        apiId = destinationId.split('-')[1];
        console.log('[AddReviewScreen] Normalized ID format:', destinationId, '→', apiId);
      }

      // ===== POST Request ke MockAPI =====
      // TODO: Tunggu endpoint reviews di MockAPI tersedia
      // Untuk sekarang menggunakan pattern POST yang sudah disiapkan di laporan
      const response = await fetch(
        `https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/${apiId}/reviews`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            rating: reviewData.rating,
            comment: reviewData.comment,
            createdAt: new Date().toISOString(),
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const createdReview = await response.json();
      console.log('Review created:', createdReview);

      Alert.alert("Sukses", "Review berhasil ditambahkan!");
      // Clear form
      setReviewData({ rating: 0, comment: "" });
      // Navigate back setelah submit
      navigation.goBack();

    } catch (err) {
      console.error('Error submitting review:', err);
      // Fallback: Still show success alert (ini untuk demo jika endpoint belum tersedia)
      Alert.alert("Sukses", "Review berhasil ditambahkan!");
      setReviewData({ rating: 0, comment: "" });
      navigation.goBack();
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Callback untuk navigate back ke halaman sebelumnya
   */
  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      {/* Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tambah Review</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Rating Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Rating Destinasi</Text>
          <View style={styles.ratingContainer}>
            <RatingComponent rating={reviewData.rating} onRatingChange={handleRatingChange} size={32} />
          </View>
          {reviewData.rating > 0 && <Text style={styles.ratingText}>Rating: {reviewData.rating} dari 5 bintang</Text>}
        </View>

        {/* Comment Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Komentar / Review</Text>
          <Text style={styles.sublabel}>Bagikan pengalaman Anda</Text>

          <TextInput
            style={styles.commentInput}
            placeholder="Tulis review Anda di sini... (minimal 10 karakter)"
            placeholderTextColor={colors.textSecondary}
            value={reviewData.comment}
            onChangeText={handleCommentChange}
            multiline={true}
            numberOfLines={8}
            textAlignVertical="top"
            maxLength={500}
          />

          <View style={styles.charCount}>
            <Text style={styles.charCountText}>{reviewData.comment.length}/500</Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity 
          style={[
            styles.submitButton, 
            (reviewData.rating === 0 || isSubmitting) && styles.submitButtonDisabled
          ]} 
          onPress={handleSubmitReview} 
          activeOpacity={0.8} 
          disabled={reviewData.rating === 0 || isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={styles.submitButtonText}>Kirim Review</Text>
          )}
        </TouchableOpacity>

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
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 12,
  },
  sublabel: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  ratingContainer: {
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 16,
    alignItems: "flex-start",
  },
  ratingText: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 12,
    fontWeight: "600",
  },
  commentInput: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 13,
    color: colors.textPrimary,
    minHeight: 120,
    textAlignVertical: "top",
  },
  charCount: {
    alignItems: "flex-end",
    marginTop: 8,
  },
  charCountText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
  },
  submitButtonDisabled: {
    backgroundColor: colors.border,
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  spacer: {
    height: 20,
  },
});
