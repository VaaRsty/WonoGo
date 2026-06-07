import { ChevronLeft, Mail, User } from "lucide-react-native";
import { useState, useEffect } from "react";
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import supabase from "../lib/supabase";

/**
 * EditProfileScreen - Halaman untuk user edit profil
 * Menggunakan TextInput untuk nama dan email
 */
export default function EditProfileScreen({ navigation }) {
  /**
   * State untuk mengelola data profil
   * name: nama pengguna
   * email: email pengguna
   */
  const [profileData, setProfileData] = useState({
    name: "",
    email: "",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setIsLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigation.replace("Login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      setProfileData({
        name: profile?.name || user.user_metadata?.name || "",
        email: user.email || "",
      });
    } catch (err) {
      console.error("[EditProfileScreen] Error fetching profile:", err.message);
      Alert.alert("Error", "Gagal memuat profil: " + err.message);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Callback untuk menangani perubahan text di field Nama
   * Memperbarui state name setiap kali user mengetik
   */
  const handleNameChange = (text) => {
    setProfileData((prev) => ({
      ...prev,
      name: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Email
   * Memperbarui state email setiap kali user mengetik
   */
  const handleEmailChange = (text) => {
    setProfileData((prev) => ({
      ...prev,
      email: text,
    }));
  };

  /**
   * Callback untuk handle submit edit profil
   * Validasi nama dan email, kemudian simpan perubahan
   */
  const handleSaveProfile = async () => {
    if (!profileData.name.trim()) {
      Alert.alert("Error", "Nama tidak boleh kosong!");
      return;
    }

    if (!profileData.email.trim()) {
      Alert.alert("Error", "Email tidak boleh kosong!");
      return;
    }

    if (!profileData.email.includes("@")) {
      Alert.alert("Error", "Format email tidak valid!");
      return;
    }

    try {
      setIsSaving(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Update public.profiles
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          name: profileData.name.trim(),
        });

      if (profileError) throw profileError;

      // Check if email changed
      if (profileData.email.trim().toLowerCase() !== user.email.toLowerCase()) {
        const { error: emailError } = await supabase.auth.updateUser({
          email: profileData.email.trim(),
        });
        if (emailError) throw emailError;

        Alert.alert("Sukses", "Profil diperbarui! Silakan periksa email baru Anda untuk memverifikasi perubahan email.");
      } else {
        Alert.alert("Sukses", "Profil berhasil diperbarui!");
      }

      navigation.goBack();
    } catch (err) {
      console.error("[EditProfileScreen] Error saving profile:", err.message);
      Alert.alert("Error", "Gagal menyimpan profil: " + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Callback untuk navigate back ke halaman sebelumnya
   */
  const handleBackPress = () => {
    navigation.goBack();
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.headerBar}>
          <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
            <ChevronLeft size={24} color={colors.textPrimary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Edit Profil</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Memuat profil...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      {/* Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7} disabled={isSaving}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profil</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Name Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nama Lengkap</Text>
          <View style={styles.inputContainer}>
            <User size={18} color={colors.textSecondary} />
            <TextInput style={styles.input} placeholder="Masukkan nama lengkap..." placeholderTextColor={colors.textSecondary} value={profileData.name} onChangeText={handleNameChange} disabled={isSaving} />
          </View>
        </View>

        {/* Email Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputContainer}>
            <Mail size={18} color={colors.textSecondary} />
            <TextInput style={styles.input} placeholder="Masukkan email..." placeholderTextColor={colors.textSecondary} value={profileData.email} onChangeText={handleEmailChange} keyboardType="email-address" autoCapitalize="none" disabled={isSaving} />
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Informasi Tambahan</Text>
          <Text style={styles.infoText}>
            • Untuk mengganti foto profil, silakan hubungi support{"\n"}• Perubahan email akan memerlukan verifikasi di alamat email baru{"\n"}• Nama profil Anda akan langsung diperbarui
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity style={[styles.saveButton, isSaving && { opacity: 0.7 }]} onPress={handleSaveProfile} activeOpacity={0.8} disabled={isSaving}>
          {isSaving ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={styles.saveButtonText}>Simpan Perubahan</Text>
          )}
        </TouchableOpacity>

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
  headerBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  container: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
  },
  infoSection: {
    backgroundColor: colors.white,
    borderRadius: 10,
    padding: 16,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: colors.textSecondary,
    lineHeight: 16,
  },
  saveButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  spacer: {
    height: 20,
  },
});
