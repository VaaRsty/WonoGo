import React, { useState, useMemo, useRef } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search, MapPin } from 'lucide-react-native';

import { destinations } from '../data/destinations';
import { colors } from '../../assets/theme';
import ItemSmall from '../components/ItemSmall';

const CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'Alam', label: 'Alam' },
  { id: 'Candi', label: 'Candi' },
  { id: 'Festival', label: 'Festival' },
  { id: 'Kuliner', label: 'Kuliner' },
  { id: 'Budaya', label: 'Budaya' },
];

export default function ExploreScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  // ===== ANIMASI: Spring Animation untuk Category Chips =====
  // Ketika kategori dipilih, akan bounce effect
  const categoryScaleRef = useRef(new Animated.Value(1)).current;

  const filteredDestinations = useMemo(() => {
    let results = destinations;

    if (selectedCategory !== 'all') {
      results = results.filter((d) => d.category === selectedCategory);
    }

    if (searchQuery.trim()) {
      results = results.filter(
        (d) =>
          d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          d.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return results;
  }, [searchQuery, selectedCategory]);

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((bid) => bid !== id) : [...prev, id]
    );
  };

  // ===== ANIMASI: Handle Category Press dengan Spring Effect =====
  // Kategori akan bounce (scale) ketika diklik - OPTIMIZED
  const handleCategoryPress = (catId) => {
    Animated.sequence([
      Animated.timing(categoryScaleRef, {
        toValue: 1.08,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(categoryScaleRef, {
        toValue: 1,
        friction: 6,
        tension: 50,
        useNativeDriver: true,
      }),
    ]).start();
    
    setSelectedCategory(catId);
  };

  // ===== LAYOUT LOGIC =====
  // Ketika user melakukan search (searchQuery tidak kosong):
  // - Search bar dan kategori di-LOCK (fixed di atas)
  // - Konten hasil search bisa di-scroll di bawah
  // Ketika belum search (searchQuery kosong):
  // - Tampilkan rekomendasi dengan scroll normal penuh

  const isSearching = searchQuery.trim().length > 0;

  const renderSearchHeader = () => (
    <>
      {/* Search Section */}
      <View style={styles.searchSection}>
        <View style={styles.searchBox}>
          <Search size={18} color={colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari destinasi..."
            placeholderTextColor={colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Kategori */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Kategori</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
        >
          {CATEGORIES.map((cat) => (
            <Animated.View
              key={cat.id}
              style={[
                {
                  transform: [
                    {
                      scale: selectedCategory === cat.id ? categoryScaleRef : 1,
                    },
                  ],
                },
              ]}
            >
              <TouchableOpacity
                style={[
                  styles.categoryChip,
                  selectedCategory === cat.id && styles.categoryChipActive,
                ]}
                onPress={() => handleCategoryPress(cat.id)}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    selectedCategory === cat.id &&
                      styles.categoryChipTextActive,
                  ]}
                >
                  {cat.label}
                </Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>
      </View>
    </>
  );

  const renderContent = () => (
    <View style={styles.section}>
      {/* Tampilkan "X Hasil Ditemukan" hanya saat user melakukan search */}
      {isSearching && (
        <Text style={styles.resultsTitle}>
          {filteredDestinations.length} Hasil Ditemukan
        </Text>
      )}

      {filteredDestinations.length > 0 ? (
        <>
          {filteredDestinations.map((item) => (
            <ItemSmall
              key={item.id}
              item={item}
              isBookmarked={bookmarkedIds.includes(item.id)}
              onPress={() => toggleBookmark(item.id)}
            />
          ))}
        </>
      ) : isSearching ? (
        // Tampilkan empty state hanya saat searching tapi tidak ada hasil
        <View style={styles.emptyState}>
          <MapPin size={40} color={colors.textSecondary} />
          <Text style={styles.emptyStateText}>Tidak Ada Hasil</Text>
          <Text style={styles.emptyStateHint}>
            Coba ubah filter atau cari kata lain
          </Text>
        </View>
      ) : (
        // Tampilkan kosong saat belum search
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateHint}>
            Mulai cari destinasi favorit kamu
          </Text>
        </View>
      )}
      <View style={styles.spacer} />
    </View>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.layoutContainer}>
        {/* ===== FIXED HEADER =====  */}
        {/* Search bar + kategori SELALU di-lock (tidak scroll bersama konten) */}
        <View style={styles.fixedHeader}>
          {renderSearchHeader()}
        </View>

        {/* ===== SCROLLABLE CONTENT ===== */}
        {/* Konten bisa di-scroll, search bar & kategori tetap di atas */}
        <ScrollView
          style={styles.scrollableContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {renderContent()}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  // ===== MAIN LAYOUT =====
  // Layout utama dengan fixed header + scrollable content
  layoutContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  container: {
    flex: 1,
  },
  // ===== FIXED HEADER =====
  // Search bar + kategori selalu di atas (tidak scroll)
  fixedHeader: {
    backgroundColor: colors.white,
    paddingBottom: 0,
  },
  // ===== SCROLLABLE CONTENT =====
  // Hanya konten hasil yang bisa scroll
  scrollableContent: {
    flex: 1,
    backgroundColor: colors.white,
  },
  searchSection: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingBottom: 10,
    backgroundColor: colors.white,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.bgLight,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
    fontWeight: '400',
  },
  section: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    backgroundColor: colors.white,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
    paddingHorizontal: 0,
  },
  categoryScroll: {
    flexGrow: 0,
    paddingHorizontal: 0,
  },
  categoryChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: colors.chipBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    marginRight: 8,
  },
  categoryChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.chipText,
  },
  categoryChipTextActive: {
    color: colors.white,
  },
  resultsTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 12,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
    gap: 8,
  },
  emptyStateText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: 8,
  },
  emptyStateHint: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  spacer: {
    height: 20,
  },
});
