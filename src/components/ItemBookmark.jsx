import { Image } from 'expo-image';
import React from 'react';
import { StyleSheet, Text, View, TouchableOpacity } from 'react-native';
import { Trash2 } from 'lucide-react-native';

import { colors, fontType } from '../../assets/theme';

export default function ItemBookmark({ item, onDelete, compact = false }) {
  return (
    <View style={[styles.card, compact && styles.cardCompact]}>
      <Image source={item.image} style={[styles.image, compact && styles.imageCompact]} contentFit="cover" />
      <View style={[styles.body, compact && styles.bodyCompact]}>
        <View style={styles.topSection}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryText}>{item.category}</Text>
          </View>
          {onDelete && compact && (
            <TouchableOpacity style={styles.deleteIconBtn} onPress={() => onDelete(item.id)}>
              <Trash2 size={16} color={colors.primary} />
            </TouchableOpacity>
          )}
        </View>
        <Text style={[styles.title, compact && styles.titleCompact]} numberOfLines={compact ? 1 : 2}>
          {item.title}
        </Text>
        {!compact && (
          <Text style={styles.description} numberOfLines={3}>
            {item.description || item.content}
          </Text>
        )}
        {!compact && onDelete && (
          <TouchableOpacity style={styles.deleteBtn} onPress={() => onDelete(item.id)}>
            <Text style={styles.deleteBtnText}>Hapus</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // Membuat kartu bookmark vertikal agar gambar besar tampil dominan di bagian atas.
  card: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
    marginBottom: 12,
    elevation: 2,
  },
  // Versi compact dengan layout horizontal
  cardCompact: {
    flexDirection: 'row',
    height: 110,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    overflow: 'hidden',
  },
  // Menentukan proporsi gambar utama agar kartu terlihat konsisten antar item.
  image: {
    width: '100%',
    height: 190,
  },
  // Versi compact dari image
  imageCompact: {
    width: 110,
    height: 110,
  },
  // Menata konten teks dengan susunan vertikal dan jarak antar elemen.
  body: {
    padding: 14,
    gap: 10,
  },
  // Versi compact dari body - horizontal layout
  bodyCompact: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 5,
    justifyContent: 'flex-start',
  },
  // Menempatkan badge kategori mengikuti ukuran konten dengan alignment kiri.
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    backgroundColor: colors.chipBg,
  },
  // Section untuk category dan delete button (compact mode)
  topSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 4,
  },
  // Icon button untuk delete (compact)
  deleteIconBtn: {
    padding: 4,
    marginRight: -4,
  },
  // Mengatur tipografi pada badge agar mudah dipindai pengguna.
  categoryText: {
    color: colors.chipText,
    fontSize: 9,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  // Mengatur judul destinasi dengan bobot tegas sebagai fokus informasi.
  title: {
    color: colors.textPrimary,
    fontSize: 17,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
    lineHeight: 24,
  },
  // Versi compact dari title
  titleCompact: {
    fontSize: 12,
    lineHeight: 15,
    fontWeight: '600',
  },
  // Menyusun ringkasan deskripsi dengan tinggi baris nyaman untuk dibaca.
  description: {
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fontType.regular,
    lineHeight: 20,
  },
  // Tombol hapus di bawah deskripsi
  deleteBtn: {
    marginTop: 8,
    paddingVertical: 8,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(46, 125, 50, 0.1)',
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteBtnText: {
    color: colors.primary,
    fontSize: 11,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
});
