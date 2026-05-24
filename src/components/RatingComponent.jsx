import React from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Star } from 'lucide-react-native';

import { colors } from '../../assets/theme';

/**
 * RatingComponent - Komponen rating dengan bintang (1-5)
 * Props:
 *   rating: nilai rating yang dipilih (1-5)
 *   onRatingChange: callback saat user klik bintang
 *   size: ukuran bintang (default 28)
 *   interactive: apakah bisa diklik atau hanya display (default true)
 */
export default function RatingComponent({
  rating,
  onRatingChange,
  size = 28,
  interactive = true,
}) {
  /**
   * Fungsi untuk handle klik bintang
   * Dipanggil saat user tap salah satu bintang
   */
  const handleStarPress = (index) => {
    if (interactive) {
      onRatingChange(index + 1);
    }
  };

  return (
    <View style={styles.container}>
      {/* Render 5 bintang */}
      {[0, 1, 2, 3, 4].map((index) => (
        <TouchableOpacity
          key={index}
          onPress={() => handleStarPress(index)}
          disabled={!interactive}
          activeOpacity={interactive ? 0.7 : 1}
        >
          <Star
            size={size}
            color={index < rating ? colors.primary : colors.border}
            fill={index < rating ? colors.primary : 'none'}
            strokeWidth={2}
          />
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 12,
  },
});
