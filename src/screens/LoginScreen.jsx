import { Lock, Mail } from "lucide-react-native";
import { useState } from "react";
import { Alert, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import supabase from "../lib/supabase";

/**
 * LoginScreen - Halaman login pengguna
 * Menggunakan TextInput untuk Email dan Password (dengan secureTextEntry)
 */
export default function LoginScreen({ navigation }) {
  /**
   * State untuk mengelola data login
   * email: input email dari user
   * password: input password (tersembunyi dengan secureTextEntry)
   */
  const [loginData, setLoginData] = useState({
    email: "",
    password: "",
  });

  const [isLoading, setIsLoading] = useState(false);

  /**
   * Callback untuk menangani perubahan text di field Email
   * Memperbarui state email setiap kali user mengetik
   */
  const handleEmailChange = (text) => {
    setLoginData((prev) => ({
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
    setLoginData((prev) => ({
      ...prev,
      password: text,
    }));
  };

  /**
   * Callback untuk handle submit login
   * Validasi email dan password, kemudian navigate ke MainApp
   */
  const handleLogin = async () => {
    if (!loginData.email.trim() || !loginData.password.trim()) {
      Alert.alert("Error", "Email dan password harus diisi!");
      return;
    }

    if (!loginData.email.includes("@")) {
      Alert.alert("Error", "Format email tidak valid!");
      return;
    }

    try {
      setIsLoading(true);
      console.log("[LoginScreen] Logging in user with email:", loginData.email);

      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginData.email.trim(),
        password: loginData.password,
      });

      if (error) {
        throw error;
      }

      console.log("[LoginScreen] Login success:", data.user.id);
      Alert.alert("Sukses", "Login berhasil!");
      
      // Navigate ke MainApp setelah login sukses
      navigation.replace("MainApp");
    } catch (error) {
      console.error("[LoginScreen] Error during login:", error.message);
      Alert.alert("Gagal Masuk", error.message || "Terjadi kesalahan saat masuk. Silakan periksa kembali email dan password Anda.");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Callback untuk navigate ke Register screen
   */
  const handleRegisterPress = () => {
    navigation.navigate("Register");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.headerTitle}>Masuk ke WonoGo!</Text>
          <Text style={styles.headerSubtitle}>Jelajahi destinasi wisata terbaik</Text>
        </View>

        {/* Form */}
        <View style={styles.formSection}>
          {/* Email Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Mail size={18} color={colors.textSecondary} />
              <TextInput style={styles.input} placeholder="Masukkan email..." placeholderTextColor={colors.textSecondary} value={loginData.email} onChangeText={handleEmailChange} keyboardType="email-address" autoCapitalize="none" />
            </View>
          </View>

          {/* Password Input */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Lock size={18} color={colors.textSecondary} />
              <TextInput style={styles.input} placeholder="Masukkan password..." placeholderTextColor={colors.textSecondary} value={loginData.password} onChangeText={handlePasswordChange} secureTextEntry={true} autoCapitalize="none" />
            </View>
          </View>

          {/* Login Button */}
          <TouchableOpacity 
            style={[styles.loginButton, isLoading && { opacity: 0.7 }]} 
            onPress={handleLogin} 
            activeOpacity={0.8}
            disabled={isLoading}
          >
            {isLoading ? (
              <ActivityIndicator size="small" color={colors.white} />
            ) : (
              <Text style={styles.loginButtonText}>Masuk</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Register Link */}
        <View style={styles.registerSection}>
          <Text style={styles.registerText}>Belum punya akun? </Text>
          <TouchableOpacity onPress={handleRegisterPress} disabled={isLoading}>
            <Text style={styles.registerLink}>Daftar di sini</Text>
          </TouchableOpacity>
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
  container: {
    flex: 1,
    paddingHorizontal: 16,
  },
  headerSection: {
    paddingVertical: 24,
    paddingBottom: 24,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
    fontWeight: "500",
  },
  formSection: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 20,
    elevation: 2,
  },
  formGroup: {
    marginBottom: 12,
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
  loginButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 14,
  },
  loginButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  registerSection: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 20,
  },
  registerText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  registerLink: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary,
  },
});
