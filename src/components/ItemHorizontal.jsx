import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Image } from 'expo-image';
import { Bookmark, CalendarDays, MessageCircle } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { colors, fontType } from '../../assets/theme';

/**
 * ItemHorizontal - Komponen kartu destinasi horizontal
 * Digunakan untuk daftar scroll horizontal (featured destinations)
 * Dapat diklik untuk membuka DetailScreen
 */
export default function ItemHorizontal({ item, isBookmarked, onPress }) {
  // Hook navigasi untuk berpindah ke DetailScreen
  const navigation = useNavigation();

  /**
   * handleCardPress - Fungsi untuk navigasi ke detail screen
   * Mengirimkan destinationId sebagai parameter
   */
  const handleCardPress = () => {
    navigation.navigate('DetailScreen', { destinationId: item.id });
  };

  /**
   * handleBookmarkPress - Fungsi untuk toggle bookmark
   * Mencegah navigasi ketika bookmark button diklik
   */
  const handleBookmarkPress = () => {
    onPress?.();
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.card}
      onPress={handleCardPress}
    >
      <Image source={item.image} style={styles.image} contentFit="cover" />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{item.category}</Text>
          </View>
          <TouchableOpacity onPress={handleBookmarkPress}>
            <Bookmark
              size={18}
              color={isBookmarked ? colors.primary : colors.textSecondary}
              fill={isBookmarked ? colors.primary : 'none'}
              strokeWidth={2}
            />
          </TouchableOpacity>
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
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  // Menata kartu horizontal dengan lebar tetap agar daftar mudah digulir.
  card: {
    width: 268,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  // Menentukan area gambar agar proporsi visual tetap konsisten.
  image: {
    width: '100%',
    height: 150,
  },
  // Menyusun isi kartu secara vertikal dengan ruang antar blok yang jelas.
  body: {
    padding: 14,
    gap: 10,
  },
  // Menata badge kategori dan ikon bookmark dalam satu baris.
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  // Mengatur bentuk badge agar menempel kiri dan mudah dibaca.
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.chipBg,
  },
  // Menjaga kontras teks pada badge kategori.
  badgeText: {
    color: colors.chipText,
    fontSize: 11,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  // Menetapkan hierarki visual judul kartu.
  title: {
    color: colors.textPrimary,
    fontSize: 16,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
    lineHeight: 22,
    minHeight: 44,
  },
  // Menata metadata agar ikon dan teks tetap sejajar horizontal.
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
  },
  // Mengelompokkan tiap metadata menjadi satu unit kecil yang rapi.
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  // Mengatur tipografi metadata agar tidak mengalahkan judul.
  metaText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontFamily: fontType.regular,
  },
});
