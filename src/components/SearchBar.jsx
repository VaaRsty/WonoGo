import React from 'react';
import {
  StyleSheet,
  View,
  TextInput,
  Pressable,
} from 'react-native';
import { X, Search } from 'lucide-react-native';

import { colors } from '../../assets/theme';

/**
 * SearchBar - Komponen search input dengan fitur clear
 * Menerima props searchPhrase dan setSearchPhrase untuk manage state
 */
export default function SearchBar({ searchPhrase, setSearchPhrase }) {
  
  /**
   * Callback untuk menangani perubahan teks di TextInput
   * Memperbarui state searchPhrase setiap kali user mengetik
   */
  const handleChangeText = (text) => {
    setSearchPhrase(text);
  };

  /**
   * Callback untuk mengosongkan search input
   * Dipicu saat user menekan tombol clear (X)
   */
  const handleClearSearch = () => {
    setSearchPhrase('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        {/* Icon search di sebelah kiri */}
        <Search size={18} color={colors.textSecondary} />

        {/* TextInput untuk menerima input pencarian dari user */}
        <TextInput
          style={styles.searchInput}
          placeholder="Cari destinasi..."
          placeholderTextColor={colors.textSecondary}
          value={searchPhrase}
          onChangeText={handleChangeText}
          autoFocus={true}
        />

        {/* Icon clear (X) - tampil kondisional jika ada text terisi */}
        {searchPhrase.length > 0 && (
          <Pressable
            style={styles.clearButton}
            onPress={handleClearSearch}
          >
            <X size={18} color={colors.textSecondary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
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
  clearButton: {
    padding: 4,
  },
});
