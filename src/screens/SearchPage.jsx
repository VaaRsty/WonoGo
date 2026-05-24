import React, { useState, useMemo } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { destinations } from '../data/destinations';
import { colors } from '../../assets/theme';
import SearchBar from '../components/SearchBar';
import ItemSmall from '../components/ItemSmall';

/**
 * SearchPage - Halaman khusus untuk search destinasi
 * Menggunakan SearchBar component dengan TextInput
 */
export default function SearchPage() {
  /**
   * State untuk mengelola search phrase
   * searchPhrase: menyimpan teks yang diketik user di search box
   */
  const [searchPhrase, setSearchPhrase] = useState('');
  const [bookmarkedIds, setBookmarkedIds] = useState([]);

  /**
   * Fungsi untuk memfilter destinasi berdasarkan searchPhrase
   * Mencari di title dan description destinasi
   */
  const filteredDestinations = useMemo(() => {
    if (searchPhrase.trim().length === 0) {
      return [];
    }

    return destinations.filter(
      (d) =>
        d.title.toLowerCase().includes(searchPhrase.toLowerCase()) ||
        d.description.toLowerCase().includes(searchPhrase.toLowerCase())
    );
  }, [searchPhrase]);

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((bid) => bid !== id) : [...prev, id]
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.container}>
        {/* Search Bar Component */}
        <SearchBar
          searchPhrase={searchPhrase}
          setSearchPhrase={setSearchPhrase}
        />

        {/* Results */}
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {searchPhrase.trim().length > 0 && (
            <>
              <View style={styles.resultsHeader}>
                <Text style={styles.resultsCount}>
                  {filteredDestinations.length} hasil ditemukan
                </Text>
              </View>

              {filteredDestinations.length > 0 ? (
                <View style={styles.resultsList}>
                  {filteredDestinations.map((item) => (
                    <ItemSmall
                      key={item.id}
                      item={item}
                      isBookmarked={bookmarkedIds.includes(item.id)}
                      onPress={toggleBookmark}
                    />
                  ))}
                </View>
              ) : (
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>Tidak ada hasil</Text>
                </View>
              )}
            </>
          )}

          {searchPhrase.trim().length === 0 && (
            <View style={styles.initialState}>
              <Text style={styles.initialText}>
                Mulai cari destinasi favorit kamu
              </Text>
            </View>
          )}

          <View style={styles.spacer} />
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
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  resultsHeader: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  resultsCount: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  resultsList: {
    paddingHorizontal: 16,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  initialState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  initialText: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  spacer: {
    height: 20,
  },
});
