import React, { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Trash2 } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { destinations } from '../data/destinations';
import { colors } from '../../assets/theme';
import ItemBookmark from '../components/ItemBookmark';

/**
 * SavedScreen - Halaman Destinasi Tersimpan
 * Menampilkan semua destinasi yang telah disimpan/di-bookmark user
 */
export default function SavedScreen() {
  const navigation = useNavigation();
  
  const [savedDestinations, setSavedDestinations] = useState([
    destinations[0],
    destinations[2],
    destinations[4],
    destinations[6],
  ]);

  const removeFromSaved = (id) => {
    setSavedDestinations((prev) =>
      prev.filter((dest) => dest.id !== id)
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={2.5} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Destinasi Tersimpan</Text>
            <Text style={styles.subtitle}>
              {savedDestinations.length} destinasi
            </Text>
          </View>
        </View>

        {/* Daftar Destinasi */}
        <ScrollView
          style={styles.listContainer}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {savedDestinations.length > 0 ? (
            <>
              {savedDestinations.map((item) => (
                <ItemBookmark
                  key={item.id}
                  item={item}
                  onDelete={removeFromSaved}
                  compact={false}
                />
              ))}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>Belum Ada Destinasi</Text>
              <Text style={styles.emptyStateText}>
                Mulai jelajahi dan simpan destinasi favorit kamu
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
    gap: 12,
  },
  backButton: {
    padding: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 40,
  },
  emptyStateTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptyStateText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  spacer: {
    height: 20,
  },
});
