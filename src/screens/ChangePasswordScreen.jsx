import { ChevronLeft, Lock } from "lucide-react-native";
import { useState } from "react";
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import supabase from "../lib/supabase";

/**
 * ChangePasswordScreen - Halaman untuk user ganti password
 * Menggunakan TextInput dengan secureTextEntry untuk password
 */
export default function ChangePasswordScreen({ navigation }) {
  /**
   * State untuk mengelola data password
   * oldPassword: password lama (untuk verifikasi)
   * newPassword: password baru
   * confirmPassword: konfirmasi password baru
   */
  const [passwordData, setPasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  /**
   * Callback untuk menangani perubahan text di field Old Password
   * Memperbarui state oldPassword setiap kali user mengetik
   */
  const handleOldPasswordChange = (text) => {
    setPasswordData((prev) => ({
      ...prev,
      oldPassword: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field New Password
   * Memperbarui state newPassword setiap kali user mengetik
   */
  const handleNewPasswordChange = (text) => {
    setPasswordData((prev) => ({
      ...prev,
      newPassword: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Confirm Password
   * Memperbarui state confirmPassword setiap kali user mengetik
   */
  const handleConfirmPasswordChange = (text) => {
    setPasswordData((prev) => ({
      ...prev,
      confirmPassword: text,
    }));
  };

  /**
   * Callback untuk handle submit ganti password
   * Validasi semua field password, kemudian simpan password baru
   */
  const handleChangePassword = async () => {
    if (!passwordData.oldPassword.trim()) {
      Alert.alert("Error", "Password lama tidak boleh kosong!");
      return;
    }

    if (!passwordData.newPassword.trim()) {
      Alert.alert("Error", "Password baru tidak boleh kosong!");
      return;
    }

    if (!passwordData.confirmPassword.trim()) {
      Alert.alert("Error", "Konfirmasi password tidak boleh kosong!");
      return;
    }

    if (passwordData.newPassword.length < 6) {
      Alert.alert("Error", "Password baru minimal 6 karakter!");
      return;
    }

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      Alert.alert("Error", "Password baru dan konfirmasi tidak cocok!");
      return;
    }

    if (passwordData.oldPassword === passwordData.newPassword) {
      Alert.alert("Error", "Password baru tidak boleh sama dengan password lama!");
      return;
    }

    try {
      setIsLoading(true);
      console.log("[ChangePasswordScreen] Updating user password...");

      // Update password in Supabase Auth
      const { error } = await supabase.auth.updateUser({
        password: passwordData.newPassword,
      });

      if (error) throw error;

      Alert.alert("Sukses", "Password berhasil diubah!");
      navigation.goBack();
    } catch (err) {
      console.error("[ChangePasswordScreen] Error updating password:", err.message);
      Alert.alert("Gagal Ganti Password", err.message || "Terjadi kesalahan saat mengganti password.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Callback untuk navigate back ke halaman sebelumnya
   */
  const handleBackPress = () => {
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      {/* Header */}
      <View style={styles.headerBar}>
        <TouchableOpacity onPress={handleBackPress} activeOpacity={0.7}>
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Ganti Password</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Info Alert */}
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>Password harus minimal 6 karakter dan tidak boleh sama dengan password lama</Text>
        </View>

        {/* Old Password Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Password Lama</Text>
          <View style={styles.inputContainer}>
            <Lock size={18} color={colors.textSecondary} />
            <TextInput style={styles.input} placeholder="Masukkan password lama..." placeholderTextColor={colors.textSecondary} value={passwordData.oldPassword} onChangeText={handleOldPasswordChange} secureTextEntry={true} />
          </View>
        </View>

        {/* New Password Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Password Baru</Text>
          <View style={styles.inputContainer}>
            <Lock size={18} color={colors.textSecondary} />
            <TextInput style={styles.input} placeholder="Masukkan password baru..." placeholderTextColor={colors.textSecondary} value={passwordData.newPassword} onChangeText={handleNewPasswordChange} secureTextEntry={true} />
          </View>
        </View>

        {/* Confirm Password Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Konfirmasi Password Baru</Text>
          <View style={styles.inputContainer}>
            <Lock size={18} color={colors.textSecondary} />
            <TextInput style={styles.input} placeholder="Masukkan ulang password baru..." placeholderTextColor={colors.textSecondary} value={passwordData.confirmPassword} onChangeText={handleConfirmPasswordChange} secureTextEntry={true} />
          </View>
        </View>

        {/* Password Strength Indicator */}
        {passwordData.newPassword.length > 0 && (
          <View style={styles.strengthIndicator}>
            <Text style={styles.strengthLabel}>Kekuatan Password:</Text>
            <View style={styles.strengthBar}>
              <View
                style={[
                  styles.strengthFill,
                  {
                    width: `${Math.min((passwordData.newPassword.length / 12) * 100, 100)}%`,
                    backgroundColor: passwordData.newPassword.length >= 12 ? colors.primary : "#FFA500",
                  },
                ]}
              />
            </View>
            <Text
              style={[
                styles.strengthText,
                {
                  color: passwordData.newPassword.length >= 12 ? colors.primary : "#FFA500",
                },
              ]}
            >
              {passwordData.newPassword.length >= 12 ? "Kuat" : "Sedang"}
            </Text>
          </View>
        )}

        {/* Submit Button */}
        <TouchableOpacity 
          style={[styles.submitButton, isLoading && { opacity: 0.7 }]} 
          onPress={handleChangePassword} 
          activeOpacity={0.8}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={colors.white} />
          ) : (
            <Text style={styles.submitButtonText}>Ubah Password</Text>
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
  infoBox: {
    backgroundColor: "#E3F2FD",
    borderRadius: 8,
    padding: 12,
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  infoText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: "500",
  },
  formGroup: {
    marginBottom: 16,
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
  strengthIndicator: {
    marginBottom: 24,
    paddingVertical: 12,
  },
  strengthLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  strengthBar: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    marginBottom: 8,
    overflow: "hidden",
  },
  strengthFill: {
    height: "100%",
    borderRadius: 4,
  },
  strengthText: {
    fontSize: 12,
    fontWeight: "600",
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 16,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  spacer: {
    height: 20,
  },
});
