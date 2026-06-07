import { useNavigation, useIsFocused } from "@react-navigation/native";
import { ChevronLeft } from "lucide-react-native";
import { useState, useEffect } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import ItemBookmark from "../components/ItemBookmark";
import supabase from "../lib/supabase";

/**
 * SavedScreen - Halaman Destinasi Tersimpan
 * Menampilkan semua destinasi yang telah disimpan/di-bookmark user
 */
export default function SavedScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();

  const [savedDestinations, setSavedDestinations] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isFocused) {
      fetchSavedDestinations();
    }
  }, [isFocused]);

  const fetchSavedDestinations = async () => {
    try {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setSavedDestinations([]);
        return;
      }

      console.log("[SavedScreen] Fetching user bookmarks from Supabase...");
      
      const { data: bookmarks, error } = await supabase
        .from("bookmarks")
        .select(`
          destinations (
            id,
            title,
            category,
            image,
            description,
            open_time,
            price,
            rating,
            reviews_count,
            total_comments
          )
        `)
        .eq("user_id", user.id);

      if (error) throw error;

      const formatted = (bookmarks || [])
        .map(b => b.destinations)
        .filter(Boolean)
        .map(item => ({
          id: String(item.id),
          title: item.title,
          category: item.category,
          image: item.image,
          description: item.description,
          openTime: item.open_time,
          price: item.price,
          rating: Number(item.rating),
          reviews: item.reviews_count,
          totalComments: item.total_comments,
        }));

      setSavedDestinations(formatted);
    } catch (err) {
      console.error("[SavedScreen] Error fetching bookmarks:", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const removeFromSaved = async (id) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const destIdNumeric = Number(id);
      
      const { error } = await supabase
        .from("bookmarks")
        .delete()
        .eq("user_id", user.id)
        .eq("destination_id", destIdNumeric);

      if (error) throw error;

      setSavedDestinations((prev) => prev.filter((dest) => dest.id !== id));
    } catch (err) {
      console.error("[SavedScreen] Error removing bookmark:", err.message);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={2.5} />
          </TouchableOpacity>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Destinasi Tersimpan</Text>
            <Text style={styles.subtitle}>{savedDestinations.length} destinasi</Text>
          </View>
        </View>

        {/* Daftar Destinasi */}
        <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false} bounces={false}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 40 }} />
          ) : savedDestinations.length > 0 ? (
            <>
              {savedDestinations.map((item) => (
                <ItemBookmark key={item.id} item={item} onDelete={removeFromSaved} compact={false} />
              ))}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateTitle}>Belum Ada Destinasi</Text>
              <Text style={styles.emptyStateText}>Mulai jelajahi dan simpan destinasi favorit kamu</Text>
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
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    backgroundColor: colors.white,
    gap: 12,
  },
  backButton: {
    padding: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 40,
  },
  emptyStateTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  emptyStateText: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
    paddingHorizontal: 20,
  },
  spacer: {
    height: 20,
  },
});
