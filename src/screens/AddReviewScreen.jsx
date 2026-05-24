import React, { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';

import { colors } from '../../assets/theme';
import RatingComponent from '../components/RatingComponent';

/**
 * AddReviewScreen - Halaman untuk user tambah review/komentar
 * Menggunakan TextInput untuk comment dan RatingComponent untuk rating
 */
export default function AddReviewScreen({ navigation }) {
  /**
   * State untuk mengelola data review
   * rating: nilai rating (1-5)
   * comment: teks komentar/review
   */
  const [reviewData, setReviewData] = useState({
    rating: 0,
    comment: '',
  });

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
   * Callback untuk handle submit review
   * Validasi rating dan comment, kemudian simpan review
   */
  const handleSubmitReview = () => {
    if (reviewData.rating === 0) {
      Alert.alert('Error', 'Pilih rating terlebih dahulu!');
      return;
    }

    if (!reviewData.comment.trim()) {
      Alert.alert('Error', 'Komentar tidak boleh kosong!');
      return;
    }

    if (reviewData.comment.length < 10) {
      Alert.alert('Error', 'Komentar minimal 10 karakter!');
      return;
    }

    Alert.alert('Sukses', 'Review berhasil ditambahkan!');
    // TODO: Send review to API/Database
    
    // Navigate back setelah submit
    navigation.goBack();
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
        <TouchableOpacity
          onPress={handleBackPress}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Tambah Review</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Rating Section */}
        <View style={styles.section}>
          <Text style={styles.label}>Rating Destinasi</Text>
          <View style={styles.ratingContainer}>
            <RatingComponent
              rating={reviewData.rating}
              onRatingChange={handleRatingChange}
              size={32}
            />
          </View>
          {reviewData.rating > 0 && (
            <Text style={styles.ratingText}>
              Rating: {reviewData.rating} dari 5 bintang
            </Text>
          )}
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
            <Text style={styles.charCountText}>
              {reviewData.comment.length}/500
            </Text>
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            styles.submitButton,
            reviewData.rating === 0 && styles.submitButtonDisabled,
          ]}
          onPress={handleSubmitReview}
          activeOpacity={0.8}
          disabled={reviewData.rating === 0}
        >
          <Text style={styles.submitButtonText}>Kirim Review</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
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
    fontWeight: '700',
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
    alignItems: 'flex-start',
  },
  ratingText: {
    fontSize: 12,
    color: colors.primary,
    marginTop: 12,
    fontWeight: '600',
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
    textAlignVertical: 'top',
  },
  charCount: {
    alignItems: 'flex-end',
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
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonDisabled: {
    backgroundColor: colors.border,
    opacity: 0.6,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  spacer: {
    height: 20,
  },
});
