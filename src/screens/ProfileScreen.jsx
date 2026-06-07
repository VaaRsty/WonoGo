import { useNavigation, useIsFocused } from "@react-navigation/native";
import { Image } from "expo-image";
import { Award, ChevronRight, Heart, LogOut, Settings } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import supabase from "../lib/supabase";

export default function ProfileScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [profile, setProfile] = useState({
    name: "Loading...",
    username: "@loading",
    bio: "",
    photo: null,
    stats: {
      posted: 0,
      following: 0,
      follower: 0,
    }
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isFocused) {
      fetchUserProfile();
    }
  }, [isFocused]);

  const fetchUserProfile = async () => {
    try {
      setIsLoading(true);
      
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigation.replace("Login");
        return;
      }

      // Fetch profile row
      const { data: profileData, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (profileError && profileError.code !== "PGRST116") {
        throw profileError;
      }

      // Calculate stats
      // 1. Destinations posted
      const { count: postedCount } = await supabase
        .from("destinations")
        .select("*", { count: "exact", head: true })
        .eq("author_id", user.id);

      // 2. Itineraries planned
      const { count: itineraryCount } = await supabase
        .from("itineraries")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      // 3. Bookmarks / Saved destinations
      const { count: bookmarkCount } = await supabase
        .from("bookmarks")
        .select("*", { count: "exact", head: true })
        .eq("user_id", user.id);

      const name = profileData?.name || user.user_metadata?.name || user.email;
      const username = profileData?.username || user.user_metadata?.username || ("@" + user.email.split("@")[0]);
      const bio = profileData?.bio || "Penjelajah alam dan pencinta budaya lokal.";
      const photo = profileData?.photo || null;

      setProfile({
        name,
        username,
        bio,
        photo: photo ? { uri: photo } : require("../../assets/images/wonogo/profile.jpeg"),
        stats: {
          posted: postedCount || 0,
          following: itineraryCount || 0,
          follower: bookmarkCount || 0,
        }
      });
    } catch (err) {
      console.error("[ProfileScreen] Error fetching user profile:", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Keluar Akun", "Apakah Anda yakin ingin keluar dari WonoGo!?", [
      {
        text: "Batal",
        style: "cancel"
      },
      {
        text: "Keluar",
        style: "destructive",
        onPress: async () => {
          try {
            await supabase.auth.signOut();
            navigation.replace("Login");
          } catch (err) {
            Alert.alert("Error", "Gagal keluar akun: " + err.message);
          }
        }
      }
    ]);
  };

  const menuItems = [
    { id: "password", label: "Ganti Password", icon: Settings, route: "ChangePassword" },
    { id: "saved", label: "Destinasi Tersimpan", icon: Heart, route: "Saved" },
    { id: "achievements", label: "Pencapaian", icon: Award, route: "Achievement" },
    { id: "settings", label: "Pengaturan", icon: Settings, route: "Settings" },
    { id: "logout", label: "Keluar", icon: LogOut, route: null, onPress: handleLogout },
  ];

  const handleMenuPress = (item) => {
    if (item.onPress) {
      item.onPress();
    } else if (item.route) {
      navigation.navigate(item.route);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          {isLoading ? (
            <ActivityIndicator size="large" color={colors.primary} style={{ paddingVertical: 40 }} />
          ) : (
            <>
              <View style={styles.photoContainer}>
                <Image source={profile.photo} style={styles.profilePhoto} contentFit="cover" />
              </View>

              <Text style={styles.profileName}>{profile.name}</Text>
              <Text style={styles.profileUsername}>{profile.username}</Text>
              <Text style={styles.profileBio}>{profile.bio}</Text>

              {/* Statistik */}
              <View style={styles.statsRow}>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{profile.stats.posted}</Text>
                  <Text style={styles.statLabel}>Kontribusi</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{profile.stats.following}</Text>
                  <Text style={styles.statLabel}>Trip</Text>
                </View>
                <View style={styles.statBox}>
                  <Text style={styles.statNumber}>{profile.stats.follower}</Text>
                  <Text style={styles.statLabel}>Tersimpan</Text>
                </View>
              </View>

              <TouchableOpacity style={styles.editButton} activeOpacity={0.8} onPress={() => navigation.navigate("EditProfile")}>
                <Text style={styles.editButtonText}>Edit Profil</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        {/* Menu */}
        <View style={styles.menuSection}>
          <Text style={styles.menuTitle}>Pengaturan & Lainnya</Text>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity key={item.id} style={styles.menuItem} activeOpacity={0.7} onPress={() => handleMenuPress(item)}>
                <View style={styles.menuItemContent}>
                  <Icon size={18} color={colors.primary} />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <ChevronRight size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.bgLight,
  },
  profileCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginVertical: 16,
    elevation: 3,
  },
  photoContainer: {
    alignItems: "center",
    marginBottom: 16,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: colors.primary,
    elevation: 2,
  },
  profileName: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "center",
    marginBottom: 4,
  },
  profileUsername: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.primary,
    textAlign: "center",
    marginBottom: 8,
  },
  profileBio: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: "center",
    lineHeight: 16,
    marginBottom: 16,
    fontWeight: "400",
  },
  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  statBox: {
    alignItems: "center",
    flex: 1,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.primary,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
    fontWeight: "500",
  },
  editButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    elevation: 2,
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.white,
  },
  menuSection: {
    marginHorizontal: 16,
    marginVertical: 16,
    marginBottom: 20,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: colors.white,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 1,
  },
  menuItemContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  menuLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textPrimary,
  },
});
