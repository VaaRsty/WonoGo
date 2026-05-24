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
import { ChevronLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { colors } from '../../assets/theme';

const CATEGORIES = [
  { id: 'Alam', label: 'Alam' },
  { id: 'Candi', label: 'Candi' },
  { id: 'Festival', label: 'Festival' },
  { id: 'Kuliner', label: 'Kuliner' },
  { id: 'Budaya', label: 'Budaya' },
];

/**
 * AddBlogForm - Screen untuk menambahkan destinasi wisata baru
 * Menggunakan TextInput dengan multiline untuk judul dan konten
 * Menyediakan kategori picker untuk memilih tipe wisata
 */
export default function AddBlogForm() {
  const navigation = useNavigation();

  /**
   * State untuk mengelola data form
   * Menggunakan single state object untuk manage title, content, dan category
   */
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'Alam',
  });

  /**
   * Callback untuk menangani perubahan text di field Judul
   * Memperbarui properti title dalam state formData
   */
  const handleTitleChange = (text) => {
    setFormData((prev) => ({
      ...prev,
      title: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Konten
   * Memperbarui properti content dalam state formData
   */
  const handleContentChange = (text) => {
    setFormData((prev) => ({
      ...prev,
      content: text,
    }));
  };

  /**
   * Callback untuk menangani pemilihan kategori
   * Memperbarui properti category dalam state formData
   */
  const handleCategorySelect = (categoryId) => {
    setFormData((prev) => ({
      ...prev,
      category: categoryId,
    }));
  };

  /**
   * Callback untuk handle submit form
   * Validasi form dan mengirim data (placeholder untuk API call)
   */
  const handleSubmit = () => {
    if (!formData.title.trim() || !formData.content.trim()) {
      Alert.alert('Error', 'Judul dan konten harus diisi!');
      return;
    }

    Alert.alert('Sukses', `Destinasi "${formData.title}" telah ditambahkan!`);
    // TODO: Send data to backend/API
    
    // Reset form
    setFormData({
      title: '',
      content: '',
      category: 'Alam',
    });

    navigation.goBack();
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
          <Text style={styles.title}>Tambah Destinasi</Text>
        </View>

        {/* Form Content */}
        <ScrollView
          style={styles.content}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {/* Field: Judul */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Judul Destinasi</Text>
            <TextInput
              style={[styles.input, styles.titleInput]}
              placeholder="Masukkan judul destinasi..."
              placeholderTextColor={colors.textSecondary}
              value={formData.title}
              onChangeText={handleTitleChange}
              multiline={true}
              numberOfLines={3}
            />
          </View>

          {/* Field: Kategori */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Kategori</Text>
            <View style={styles.categoryContainer}>
              {CATEGORIES.map((cat) => (
                <TouchableOpacity
                  key={cat.id}
                  style={[
                    styles.categoryButton,
                    formData.category === cat.id && styles.categoryButtonActive,
                  ]}
                  onPress={() => handleCategorySelect(cat.id)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.categoryButtonText,
                      formData.category === cat.id && styles.categoryButtonTextActive,
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Field: Konten/Deskripsi */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Deskripsi</Text>
            <TextInput
              style={[styles.input, styles.contentInput]}
              placeholder="Masukkan deskripsi destinasi..."
              placeholderTextColor={colors.textSecondary}
              value={formData.content}
              onChangeText={handleContentChange}
              multiline={true}
              numberOfLines={8}
              textAlignVertical="top"
            />
          </View>

          {/* Tombol Submit */}
          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>Tambahkan Destinasi</Text>
          </TouchableOpacity>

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
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 16,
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
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 13,
    color: colors.textPrimary,
  },
  titleInput: {
    height: 100,
  },
  contentInput: {
    height: 200,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  categoryButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  categoryButtonTextActive: {
    color: colors.white,
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    elevation: 2,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.white,
  },
  spacer: {
    height: 20,
  },
});
