import React, { useState } from 'react';
import {
  FlatList,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Bell, Search, X } from 'lucide-react-native';

import ListBlog from './src/components/ListBlog';
import { categories } from './src/data/categories';
import { colors, fontType } from './assets/theme';

// Props kategori dikirim dari App agar status aktif tetap terpusat.
function FlatListCategory({
  data, // Props data kategori diterima dari App untuk dirender horizontal.
  selected, // Props selected diterima untuk menandai kategori yang aktif.
  onSelect, // Props onSelect diterima untuk mengubah kategori aktif saat ditekan.
}) {
  return (
    <FlatList
      data={data}
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.categoryList}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => {
        const isSelected = item.id === selected;

        return (
          <TouchableOpacity
            activeOpacity={0.85}
            style={[styles.categoryChip, isSelected && styles.categoryChipActive]}
            onPress={() => onSelect(item.id)}>
            <Text style={[styles.categoryChipText, isSelected && styles.categoryChipTextActive]}>
              {item.title}
            </Text>
          </TouchableOpacity>
        );
      }}
    />
  );
}

// Komponen utama sebagai entry point tampilan beranda WonoGo!.
export default function App() {
  // State selected menyimpan id kategori yang sedang aktif dipilih pengguna.
  const [selected, setSelected] = useState('populer'); // State untuk melacak kategori aktif.

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        contentInsetAdjustmentBehavior="always">
        <View style={styles.container}>
          <View style={styles.headerRow}>
            <View>
              <Text style={styles.appName}>WonoGo!</Text>
              <Text style={styles.appTagline}>Eksplorasi Wisata Alam dan Seni Budaya Wonosobo</Text>
            </View>
            <TouchableOpacity activeOpacity={0.8} style={styles.headerButton}>
              <Bell size={18} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <View style={styles.searchSection}>
            <View style={styles.searchContainer}>
              <Search size={16} color={colors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Cari destinasi atau event..."
                placeholderTextColor={colors.textSecondary}
                editable={false}
              />
              <X size={16} color={colors.textSecondary} />
            </View>
          </View>

          <View style={styles.categorySection}>
            <Text style={styles.categoryTitle}>Kategori Eksplorasi</Text>
            {/* Props data kategori dikirim ke FlatListCategory agar warna aktif mengikuti state selected. */}
            <FlatListCategory
              data={categories} // Props data kategori dikirim dari App ke FlatListCategory.
              selected={selected} // Props selected dikirim dari App ke FlatListCategory.
              onSelect={setSelected} // Props onSelect dikirim dari App ke FlatListCategory.
            />
          </View>

          <ListBlog />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Blok area aman agar konten tidak tertimpa notch/status bar.
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  // Blok jarak bawah pada konten scroll vertikal utama.
  scrollContent: {
    paddingTop: 4,
    paddingBottom: 24,
  },
  // Blok kontainer utama untuk mengatur padding dan jarak antar section.
  container: {
    paddingHorizontal: 16,
    paddingTop: 8,
    gap: 16,
  },
  // Blok baris header berisi judul aplikasi dan tombol aksi.
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  // Blok gaya tipografi judul aplikasi.
  appName: {
    color: colors.textPrimary,
    fontSize: 28,
    fontFamily: fontType.bold,
    fontWeight: '700',
  },
  // Blok gaya teks subjudul aplikasi.
  appTagline: {
    marginTop: 4,
    color: colors.textSecondary,
    fontSize: 13,
    fontFamily: fontType.regular,
  },
  // Blok tombol notifikasi agar interaktif saat ditekan.
  headerButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  // Kontainer untuk blok kategori horizontal di bawah hero.
  categorySection: {
    gap: 12,
  },
  // Search container styling
  searchSection: {
    marginBottom: 0,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 13,
    fontFamily: fontType.regular,
  },
  // Judul kecil untuk section kategori.
  categoryTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
    lineHeight: 24,
  },
  // Jarak antar item pada daftar kategori horizontal.
  categoryList: {
    gap: 10,
    paddingRight: 12,
    paddingBottom: 2,
  },
  // Bentuk tombol kategori agar mudah ditekan pengguna.
  categoryChip: {
    minHeight: 34,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBg,
    justifyContent: 'center',
  },
  // Styling untuk kategori yang aktif/dipilih
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  // Gaya teks kategori yang konsisten dengan tema.
  categoryChipText: {
    color: colors.chipText,
    fontSize: 12,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  // Gaya teks kategori yang aktif
  categoryChipTextActive: {
    color: '#ffffff',
  },
});

