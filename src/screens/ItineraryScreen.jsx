import React, { useState } from 'react';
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
import ItemBookmark from '../components/ItemBookmark';

export default function ItineraryScreen() {
  const [savedDestinations, setSavedDestinations] = useState([
    destinations[0],
    destinations[2],
    destinations[4],
  ]);

  const removeFromItinerary = (id) => {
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
          <Text style={styles.title}>Rencana Perjalanan</Text>
          <Text style={styles.subtitle}>
            {savedDestinations.length} tempat disimpan
          </Text>
        </View>

        {/* Daftar */}
        <ScrollView
          style={styles.listContainer}
          showsVerticalScrollIndicator={false}
        >
          {savedDestinations.length > 0 ? (
            <>
              {savedDestinations.map((item) => (
                <ItemBookmark
                  key={item.id}
                  item={item}
                  onDelete={removeFromItinerary}
                  compact={true}
                />
              ))}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>Rencana Kosong</Text>
              <Text style={styles.emptyStateText}>
                Mulai jelajahi dan simpan destinasi favorit
              </Text>
            </View>
          )}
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
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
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
  },
});
