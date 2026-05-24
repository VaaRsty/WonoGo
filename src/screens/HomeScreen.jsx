import React, { useState, useMemo, useRef } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Cloud } from 'lucide-react-native';

import { destinations } from '../data/destinations';
import { profileData } from '../data/profiledata';
import { colors } from '../../assets/theme';
import ListHorizontal from '../components/ListHorizontal';
import ItemSmall from '../components/ItemSmall';
import ListBlog from '../components/ListBlog';

const CATEGORIES = [
  { id: 'all', label: 'Semua' },
  { id: 'Alam', label: 'Alam' },
  { id: 'Candi', label: 'Candi' },
  { id: 'Festival', label: 'Festival' },
  { id: 'Kuliner', label: 'Kuliner' },
  { id: 'Budaya', label: 'Budaya' },
];

const WEATHER_TEMP = 22;

export default function HomeScreen() {
  const [bookmarkedIds, setBookmarkedIds] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');

  // ===== ANIMASI: Spring Animation untuk Kategori Cards =====
  const categoryScaleRef = useRef(new Animated.Value(1)).current;

  const filteredDestinations = useMemo(() => {
    if (selectedCategory === 'all') {
      return destinations;
    }
    return destinations.filter(
      (dest) => dest.category === selectedCategory
    );
  }, [selectedCategory]);

  const featuredDestinations = destinations.slice(0, 5);
  const festivals = destinations.filter((d) => d.category === 'Festival');

  const toggleBookmark = (id) => {
    setBookmarkedIds((prev) =>
      prev.includes(id) ? prev.filter((bid) => bid !== id) : [...prev, id]
    );
  };

  // ===== ANIMASI: Handle Category Press dengan Spring Effect =====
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

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />
      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greetingLabel}>Selamat Datang</Text>
            <Text style={styles.greetingName}>{profileData.name}</Text>
          </View>
          <View style={styles.weatherContainer}>
            <Cloud size={20} color={colors.primary} />
            <Text style={styles.weatherTemp}>{WEATHER_TEMP}°C</Text>
          </View>
        </View>

        {/* Destinasi Sorotan */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Destinasi Sorotan</Text>
          <View style={styles.horizontalListContainer}>
            <ListHorizontal
              data={featuredDestinations}
              bookmarkedIds={bookmarkedIds}
              onToggleBookmark={toggleBookmark}
            />
          </View>
        </View>

        {/* Event Budaya */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Event Budaya</Text>
            <TouchableOpacity>
              <Text style={styles.seeAllLink}>Lihat Semua</Text>
            </TouchableOpacity>
          </View>
          {festivals.map((item) => (
            <ItemSmall
              key={item.id}
              item={item}
              isBookmarked={bookmarkedIds.includes(item.id)}
              onPress={() => toggleBookmark(item.id)}
            />
          ))}
        </View>

        {/* Kategori */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Jelajahi Kategori</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryContainer}>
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
                    styles.categoryCard,
                    selectedCategory === cat.id && styles.categoryCardActive,
                  ]}
                  onPress={() => handleCategoryPress(cat.id)}
                >
                  <Text
                    style={[
                      styles.categoryText,
                      selectedCategory === cat.id && styles.categoryTextActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </ScrollView>
        </View>

        {/* Blog & Berita */}
        <View style={styles.section}>
          <ListBlog />
        </View>

        <View style={styles.spacer} />
      </ScrollView>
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  greetingLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '400',
    marginBottom: 2,
  },
  greetingName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  weatherContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  weatherTemp: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
  },
  section: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  seeAllLink: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  horizontalListContainer: {
    marginHorizontal: -16,
  },
  categoryContainer: {
    marginHorizontal: -16,
    paddingHorizontal: 16,
  },
  categoryCard: {
    minWidth: 75,
    minHeight: 38,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginRight: 10,
    backgroundColor: colors.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryCardActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  categoryTextActive: {
    color: colors.white,
  },
  spacer: {
    height: 20,
  },
});
