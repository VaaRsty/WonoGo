import React, { useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated } from 'react-native';
import { Image } from 'expo-image';
import { CalendarDays, MessageCircle, Bookmark } from 'lucide-react-native';

import { colors, fontType } from '../../assets/theme';

export default function ItemSmall({
  item,
  isBookmarked = false,
  onPress = () => {},
}) {
  // ===== ANIMASI: Scale Animation untuk Bookmark Button =====
  // Button akan scale up saat di-press
  const bookmarkScaleRef = useRef(new Animated.Value(1)).current;

  const handleBookmarkPress = () => {
    // Trigger scale animation - OPTIMIZED
    Animated.sequence([
      Animated.timing(bookmarkScaleRef, {
        toValue: 1.15, // Kurangi dari 1.2 ke 1.15 (lebih halus)
        duration: 100, // Kurangi dari 150ms ke 100ms
        useNativeDriver: true,
      }),
      Animated.timing(bookmarkScaleRef, {
        toValue: 1,
        duration: 100, // Kurangi dari 150ms ke 100ms
        useNativeDriver: true,
      }),
    ]).start();

    // Trigger callback
    onPress();
  };
  return (
    <View style={styles.card}>
      <Image source={item.image} style={styles.image} contentFit="cover" />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.metaBadge}>
            <Text style={styles.metaBadgeText}>{item.category}</Text>
          </View>
          {/* ===== ANIMASI: Bookmark Button dengan Scale Effect ===== */}
          <Animated.View
            style={[
              styles.bookmarkButton,
              {
                transform: [{ scale: bookmarkScaleRef }],
              },
            ]}
          >
            <TouchableOpacity onPress={handleBookmarkPress}>
              <Bookmark
                size={16}
                color={isBookmarked ? colors.primary : colors.textSecondary}
                fill={isBookmarked ? colors.primary : 'none'}
                strokeWidth={2}
              />
            </TouchableOpacity>
          </Animated.View>
        </View>
        <Text style={styles.title} numberOfLines={2}>
          {item.title}
        </Text>
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <CalendarDays size={12} color={colors.textSecondary} />
            <Text style={styles.metaText}>{item.createdAt}</Text>
          </View>
          <View style={styles.metaItem}>
            <MessageCircle size={12} color={colors.textSecondary} />
            <Text style={styles.metaText}>{item.totalComments} komentar</Text>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Menyusun kartu vertikal agar gambar kecil dan teks tetap proporsional.
  card: {
    flexDirection: 'row',
    minHeight: 150,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
    marginBottom: 10,
  },
  // Menentukan lebar thumbnail agar konsisten antar item.
  image: {
    width: 130,
    height: 150,
  },
  // Menata konten teks dalam kolom dengan jarak yang seimbang.
  body: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 8,
  },
  // Top row menggunakan flexDirection: 'row' dan justifyContent: 'space-between'
  // untuk memposisikan badge di kiri dan bookmark button di kanan.
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Menempatkan badge kategori di awal kartu.
  metaBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.chipBg,
  },
  // Menjaga teks badge tetap terbaca dan ringkas.
  metaBadgeText: {
    color: colors.chipText,
    fontSize: 11,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  // Bookmark button styling
  bookmarkButton: {
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Menetapkan ukuran judul agar mudah dipindai cepat.
  title: {
    color: colors.textPrimary,
    fontSize: 14,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
    lineHeight: 20,
    minHeight: 40,
  },
  // Menyusun metadata dalam baris kecil.
  metaRow: {
    gap: 8,
  },
  // Menjaga ikon dan teks metadata tetap sejajar.
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  // Memberi warna sekunder pada metadata agar hierarki visual jelas.
  metaText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontFamily: fontType.regular,
  },
});
