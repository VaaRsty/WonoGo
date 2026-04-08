import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { CalendarDays, MessageCircle } from 'lucide-react-native';

import { colors, fontType } from '../../assets/theme';

// Props item diterima dari ListBlog agar kartu vertikal menampilkan data destinasi yang sesuai.
export default function ItemSmall({
  item, // Props item diterima dari ListBlog untuk isi kartu vertikal.
}) {
  return (
    <View style={styles.card}>
      <Image source={item.image} style={styles.image} contentFit="cover" />
      <View style={styles.body}>
        <View style={styles.metaBadge}>
          <Text style={styles.metaBadgeText}>{item.category}</Text>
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
  card: {
    flexDirection: 'row',
    minHeight: 128,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  image: {
    width: 112,
    height: '100%',
  },
  body: {
    flex: 1,
    padding: 12,
    gap: 8,
  },
  metaBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: colors.chipBg,
  },
  metaBadgeText: {
    color: colors.chipText,
    fontSize: 11,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  title: {
    color: colors.textPrimary,
    fontSize: 14,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
    lineHeight: 20,
    minHeight: 40,
  },
  metaRow: {
    gap: 8,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    color: colors.textSecondary,
    fontSize: 11,
    fontFamily: fontType.regular,
  },
});