import React, { useState } from 'react';
import {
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
import { colors, fontType } from './assets/theme';

// Daftar kategori utama WonoGo! untuk navigasi horizontal.
const categories = ['Populer', 'Alam', 'Candi', 'Festival', 'Budaya', 'Kuliner'];

// Komponen utama sebagai entry point tampilan beranda WonoGo!.
export default function App() {
  const [selectedCategory, setSelectedCategory] = useState('Populer');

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
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryList}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category}
                  activeOpacity={0.85}
                  style={[
                    styles.categoryChip,
                    selectedCategory === category && styles.categoryChipActive,
                  ]}
                  onPress={() => setSelectedCategory(category)}>
                  <Text
                    style={[
                      styles.categoryChipText,
                      selectedCategory === category && styles.categoryChipTextActive,
                    ]}>
                    {category}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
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
    paddingTop: 6,
    paddingBottom: 24,
  },
  // Blok kontainer utama untuk mengatur padding dan jarak antar section.
  container: {
    paddingHorizontal: 12,
    paddingTop: 8,
    gap: 12,
  },
  // Blok baris header berisi judul aplikasi dan tombol aksi.
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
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
    gap: 10,
  },
  // Search container styling
  searchSection: {
    marginBottom: 6,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 12,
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
  },
  // Jarak antar item pada daftar kategori horizontal.
  categoryList: {
    gap: 10,
    paddingRight: 8,
  },
  // Bentuk tombol kategori agar mudah ditekan pengguna.
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.chipBg,
  },
  // Styling untuk kategori yang aktif/dipilih
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  // Gaya teks kategori yang konsisten dengan tema.
  categoryChipText: {
    color: colors.chipText,
    fontSize: 13,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  // Gaya teks kategori yang aktif
  categoryChipTextActive: {
    color: '#ffffff',
  },
});

