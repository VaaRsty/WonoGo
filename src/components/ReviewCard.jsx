import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors } from '../../assets/theme';
import RatingComponent from './RatingComponent';

/**
 * ReviewCard - Komponen untuk menampilkan single review/komentar
 * Props:
 *   review: object {userName, userAvatar, rating, comment, createdAt}
 */
export default function ReviewCard({ review }) {
  return (
    <View style={styles.container}>
      {/* Header - User info & rating */}
      <View style={styles.header}>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{review.userName}</Text>
          <Text style={styles.createdAt}>{review.createdAt}</Text>
        </View>

        {/* Rating display (non-interactive) */}
        <View style={styles.ratingSection}>
          <RatingComponent
            rating={review.rating}
            interactive={false}
            size={16}
          />
        </View>
      </View>

      {/* Comment text */}
      <Text style={styles.comment}>{review.comment}</Text>

      {/* Optional: Helpful buttons */}
      <View style={styles.footer}>
        <Text style={styles.helpfulText}>Apakah review ini membantu?</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    marginBottom: 12,
  },
  userInfo: {
    marginBottom: 8,
  },
  userName: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  createdAt: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  ratingSection: {
    marginBottom: 4,
  },
  comment: {
    fontSize: 13,
    color: colors.textPrimary,
    lineHeight: 18,
    marginBottom: 12,
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 8,
  },
  helpfulText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
});
