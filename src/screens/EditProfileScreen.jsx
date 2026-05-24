import React, { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, User, Mail } from 'lucide-react-native';

import { colors } from '../../assets/theme';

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
    name: 'John Doe',
    email: 'john.doe@example.com',
  });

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
  const handleSaveProfile = () => {
    if (!profileData.name.trim()) {
      Alert.alert('Error', 'Nama tidak boleh kosong!');
      return;
    }

    if (!profileData.email.trim()) {
      Alert.alert('Error', 'Email tidak boleh kosong!');
      return;
    }

    if (!profileData.email.includes('@')) {
      Alert.alert('Error', 'Format email tidak valid!');
      return;
    }

    Alert.alert('Sukses', 'Profil berhasil diperbarui!');
    // TODO: Send profile update to API/Database
    
    // Navigate back setelah simpan
    navigation.goBack();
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
        <TouchableOpacity
          onPress={handleBackPress}
          activeOpacity={0.7}
        >
          <ChevronLeft size={24} color={colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profil</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.container}
        showsVerticalScrollIndicator={false}
        bounces={false}
      >
        {/* Name Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Nama Lengkap</Text>
          <View style={styles.inputContainer}>
            <User size={18} color={colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Masukkan nama lengkap..."
              placeholderTextColor={colors.textSecondary}
              value={profileData.name}
              onChangeText={handleNameChange}
            />
          </View>
        </View>

        {/* Email Input */}
        <View style={styles.formGroup}>
          <Text style={styles.label}>Email</Text>
          <View style={styles.inputContainer}>
            <Mail size={18} color={colors.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="Masukkan email..."
              placeholderTextColor={colors.textSecondary}
              value={profileData.email}
              onChangeText={handleEmailChange}
              keyboardType="email-address"
            />
          </View>
        </View>

        {/* Info Section */}
        <View style={styles.infoSection}>
          <Text style={styles.infoTitle}>Informasi Tambahan</Text>
          <Text style={styles.infoText}>
            • Untuk mengganti foto profil, silakan hubungi support{'\n'}
            • Perubahan email akan memerlukan verifikasi{'\n'}
            • Data profil Anda akan diperbarui dalam 24 jam
          </Text>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          style={styles.saveButton}
          onPress={handleSaveProfile}
          activeOpacity={0.8}
        >
          <Text style={styles.saveButtonText}>Simpan Perubahan</Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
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
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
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
    fontWeight: '700',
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
    alignItems: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  spacer: {
    height: 20,
  },
});
