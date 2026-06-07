import { ChevronLeft, Lock, Mail, User } from "lucide-react-native";
import { useState } from "react";
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import supabase from "../lib/supabase";

/**
 * RegisterScreen - Halaman registrasi pengguna baru
 * Menggunakan TextInput untuk Nama, Email, dan Password
 */
export default function RegisterScreen({ navigation }) {
  /**
   * State untuk mengelola data registrasi
   * name: nama lengkap pengguna
   * email: email pengguna
   * password: password dengan secureTextEntry
   * confirmPassword: konfirmasi password
   */
  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  /**
   * Callback untuk menangani perubahan text di field Nama
   * Memperbarui state name setiap kali user mengetik
   */
  const handleNameChange = (text) => {
    setRegisterData((prev) => ({
      ...prev,
      name: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Email
   * Memperbarui state email setiap kali user mengetik
   */
  const handleEmailChange = (text) => {
    setRegisterData((prev) => ({
      ...prev,
      email: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Password
   * Memperbarui state password setiap kali user mengetik
   * Catatan: TextInput dengan secureTextEntry akan menyembunyikan karakter yang diketik
   */
  const handlePasswordChange = (text) => {
    setRegisterData((prev) => ({
      ...prev,
      password: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Konfirmasi Password
   * Memperbarui state confirmPassword setiap kali user mengetik
   */
  const handleConfirmPasswordChange = (text) => {
    setRegisterData((prev) => ({
      ...prev,
      confirmPassword: text,
    }));
  };

  /**
   * Callback untuk handle submit registrasi
   * Validasi semua field dan password match, kemudian navigate ke Login
   */
  const handleRegister = async () => {
    if (!registerData.name.trim() || !registerData.email.trim() || !registerData.password.trim() || !registerData.confirmPassword.trim()) {
      Alert.alert("Error", "Semua field harus diisi!");
      return;
    }

    if (!registerData.email.includes("@")) {
      Alert.alert("Error", "Format email tidak valid!");
      return;
    }

    if (registerData.password.length < 6) {
      Alert.alert("Error", "Password minimal 6 karakter!");
      return;
    }

    if (registerData.password !== registerData.confirmPassword) {
      Alert.alert("Error", "Password dan konfirmasi password tidak cocok!");
      return;
    }

    try {
      setIsLoading(true);
      console.log("[RegisterScreen] Registering user with email:", registerData.email);

      // Sign up the user with Supabase. Metadata is passed in options.data
      const { data, error } = await supabase.auth.signUp({
        email: registerData.email.trim(),
        password: registerData.password,
        options: {
          data: {
            name: registerData.name.trim(),
            username: '@' + registerData.email.split('@')[0],
          }
        }
      });

      if (error) {
        throw error;
      }

      console.log("[RegisterScreen] Registration success:", data.user?.id);
      Alert.alert("Sukses", "Akun berhasil dibuat! Silakan login.");
      
      // Navigate kembali ke Login screen setelah registrasi sukses
      navigation.navigate("Login");
    } catch (error) {
      console.error("[RegisterScreen] Error during signup:", error.message);
      Alert.alert("Gagal Daftar", error.message || "Terjadi kesalahan saat pendaftaran.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Header dengan Back Button */}
        <View style={styles.headerContainer}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()} disabled={isLoading}>
            <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Daftar Akun Baru</Text>
        </View>

        {/* Form */}
        <View style={styles.formSection}>
          {/* Nama Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <View style={styles.inputContainer}>
              <User size={18} color={colors.textSecondary} />
              <TextInput style={styles.input} placeholder="Masukkan nama lengkap..." placeholderTextColor={colors.textSecondary} value={registerData.name} onChangeText={handleNameChange} autoCapitalize="words" />
            </View>
          </View>

          {/* Email Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Mail size={18} color={colors.textSecondary} />
              <TextInput style={styles.input} placeholder="Masukkan email..." placeholderTextColor={colors.textSecondary} value={registerData.email} onChangeText={handleEmailChange} keyboardType="email-address" autoCapitalize="none" />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Lock size={18} color={colors.textSecondary} />
              <TextInput style={styles.input} placeholder="Minimal 6 karakter" placeholderTextColor={colors.textSecondary} value={registerData.password} onChangeText={handlePasswordChange} secureTextEntry={true} autoCapitalize="none" />
            </View>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Konfirmasi Password</Text>
            <View style={styles.inputContainer}>
              <Lock size={18} color={colors.textSecondary} />
              <TextInput style={styles.input} placeholder="Ketik ulang password" placeholderTextColor={colors.textSecondary} value={registerData.confirmPassword} onChangeText={handleConfirmPasswordChange} secureTextEntry={true} autoCapitalize="none" />
            </View>
          </View>

          {/* Register Button */}
          <TouchableOpacity 
            style={[styles.registerButton, isLoading && { opacity: 0.7 }]} 
            onPress={handleRegister} 
            activeOpacity={0.8}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.registerButtonText}>Daftar</Text>
            )}
          </TouchableOpacity>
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
    paddingHorizontal: 16,
  },
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  formSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 20,
    elevation: 2,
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
  },
  input: {
    flex: 1,
    fontSize: 13,
    color: colors.textPrimary,
  },
  registerButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 24,
  },
  registerButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  spacer: {
    height: 40,
  },
});
