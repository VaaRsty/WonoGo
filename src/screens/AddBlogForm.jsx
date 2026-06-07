import { useNavigation } from "@react-navigation/native";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { ChevronLeft, Image as ImageIcon } from "lucide-react-native";
import { useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";
import supabase from "../lib/supabase";

const CATEGORIES = [
  { id: "Alam", label: "Alam" },
  { id: "Candi", label: "Candi" },
  { id: "Festival", label: "Festival" },
  { id: "Kuliner", label: "Kuliner" },
  { id: "Budaya", label: "Budaya" },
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
   * ===== Schema MockAPI =====
   * title, category, description, image, openTime, price, rating, reviews, totalComments, createdAt
   */
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "Alam",
    image: null,
    openTime: "08:00 - 17:00",
    price: "Rp 0",
    rating: 5,
    reviews: 0,
    totalComments: 0,
    createdAt: new Date().toLocaleDateString("id-ID", { year: "numeric", month: "short", day: "numeric" }),
  });

  /**
   * State untuk mengelola loading state saat submit
   */
  const [isSubmitting, setIsSubmitting] = useState(false);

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
   * Callback untuk menangani perubahan text di field Deskripsi
   * Memperbarui properti description dalam state formData
   */
  const handleDescriptionChange = (text) => {
    setFormData((prev) => ({
      ...prev,
      description: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Jam Operasional
   */
  const handleOpenTimeChange = (text) => {
    setFormData((prev) => ({
      ...prev,
      openTime: text,
    }));
  };

  /**
   * Callback untuk menangani perubahan text di field Harga
   */
  const handlePriceChange = (text) => {
    setFormData((prev) => ({
      ...prev,
      price: text,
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
   * Callback untuk menangani pemilihan gambar dari galeri
   * Menggunakan expo-image-picker untuk memilih gambar
   * Convert ke Base64 untuk di-kirim ke MockAPI
   */
  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled) {
        const imageUri = result.assets[0].uri;

        // ===== Convert image ke Base64 untuk MockAPI =====
        const base64 = await FileSystem.readAsStringAsync(imageUri, {
          encoding: 'base64',
        });

        // Simpan base64 string di state
        setFormData((prev) => ({
          ...prev,
          image: `data:image/jpeg;base64,${base64}`,
        }));
      }
    } catch (err) {
      console.error("Error picking image:", err);
      Alert.alert("Error", "Gagal memilih gambar");
    }
  };

  /**
   * Callback untuk menghapus gambar yang dipilih
   */
  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: null,
    }));
  };

  /**
   * Callback untuk handle submit form
   * Validasi form dan mengirim data ke server via API
   * Method: POST
   * Endpoint: POST /blogs
   * ===== Sesuai Schema MockAPI =====
   */
  const handleSubmit = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.openTime.trim() || !formData.price.trim()) {
      Alert.alert("Error", "Semua field harus diisi!");
      return;
    }

    try {
      setIsSubmitting(true);

      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        Alert.alert("Gagal", "Anda harus login untuk menambahkan destinasi!");
        return;
      }

      console.log("[AddBlogForm] Submitting data to Supabase public.destinations:", formData);

      // Insert destination row into Supabase
      const { data, error } = await supabase
        .from("destinations")
        .insert({
          title: formData.title.trim(),
          description: formData.description.trim(),
          category: formData.category,
          image: formData.image, // Base64 encoded string
          open_time: formData.openTime,
          price: formData.price,
          rating: 5,
          reviews_count: 0,
          total_comments: 0,
          author_id: user.id,
        })
        .select()
        .single();

      if (error) throw error;

      console.log("[AddBlogForm] Inserted successfully:", data.id);

      // Tampilkan success message
      Alert.alert("Sukses", `Destinasi "${formData.title}" telah ditambahkan!`);

      // Reset form
      setFormData({
        title: "",
        description: "",
        category: "Alam",
        image: null,
        openTime: "08:00 - 17:00",
        price: "Rp 0",
        rating: 5,
        reviews: 0,
        totalComments: 0,
        createdAt: new Date().toLocaleDateString("id-ID", { year: "numeric", month: "short", day: "numeric" }),
      });

      // Kembali ke halaman sebelumnya
      navigation.goBack();
    } catch (err) {
      console.error("Error posting blog to Supabase:", err.message);
      Alert.alert("Gagal", `Terjadi kesalahan saat menambahkan destinasi: ${err.message}`);
    } finally {
      setIsSubmitting(false);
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
          <Text style={styles.title}>Tambah Destinasi</Text>
        </View>

        {/* Form Content */}
        <ScrollView style={styles.content} showsVerticalScrollIndicator={false} bounces={false}>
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
                <TouchableOpacity key={cat.id} style={[styles.categoryButton, formData.category === cat.id && styles.categoryButtonActive]} onPress={() => handleCategorySelect(cat.id)} activeOpacity={0.7}>
                  <Text style={[styles.categoryButtonText, formData.category === cat.id && styles.categoryButtonTextActive]}>{cat.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Field: Gambar */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Gambar Destinasi</Text>

            {formData.image ? (
              <View style={styles.imagePreviewContainer}>
                <Image source={{ uri: formData.image }} style={styles.imagePreview} />
                <TouchableOpacity style={styles.removeImageButton} onPress={handleRemoveImage} activeOpacity={0.7}>
                  <Text style={styles.removeImageText}>✕</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity style={styles.imagePicker} onPress={handlePickImage} activeOpacity={0.7}>
                <ImageIcon size={32} color={colors.primary} />
                <Text style={styles.imagePickerText}>Pilih Gambar</Text>
                <Text style={styles.imagePickerSubtext}>dari galeri</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Field: Deskripsi */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Deskripsi</Text>
            <TextInput
              style={[styles.input, styles.contentInput]}
              placeholder="Masukkan deskripsi destinasi..."
              placeholderTextColor={colors.textSecondary}
              value={formData.description}
              onChangeText={handleDescriptionChange}
              multiline={true}
              numberOfLines={8}
              textAlignVertical="top"
            />
          </View>

          {/* Field: Jam Operasional */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Jam Operasional</Text>
            <TextInput style={styles.input} placeholder="Contoh: 08:00 - 17:00" placeholderTextColor={colors.textSecondary} value={formData.openTime} onChangeText={handleOpenTimeChange} />
          </View>

          {/* Field: Harga Tiket */}
          <View style={styles.formGroup}>
            <Text style={styles.label}>Harga Tiket</Text>
            <TextInput style={styles.input} placeholder="Contoh: Gratis atau Rp 50.000" placeholderTextColor={colors.textSecondary} value={formData.price} onChangeText={handlePriceChange} />
          </View>

          {/* Tombol Submit */}
          <TouchableOpacity style={[styles.submitButton, isSubmitting && styles.submitButtonDisabled]} onPress={handleSubmit} activeOpacity={0.8} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <ActivityIndicator size="small" color={colors.white} style={{ marginRight: 8 }} />
                <Text style={styles.submitButtonText}>Menambahkan...</Text>
              </>
            ) : (
              <Text style={styles.submitButtonText}>Tambahkan Destinasi</Text>
            )}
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
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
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
    fontWeight: "700",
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
    flexDirection: "row",
    flexWrap: "wrap",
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
    fontWeight: "600",
    color: colors.textPrimary,
  },
  categoryButtonTextActive: {
    color: colors.white,
  },
  // ===== Image Picker Styles =====
  imagePicker: {
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: colors.primary,
    borderRadius: 10,
    paddingVertical: 30,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F9FF",
    gap: 8,
  },
  imagePickerText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
  imagePickerSubtext: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  imagePreviewContainer: {
    position: "relative",
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: colors.bgLight,
  },
  imagePreview: {
    width: "100%",
    height: 200,
    borderRadius: 10,
  },
  removeImageButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  removeImageText: {
    fontSize: 18,
    color: colors.white,
    fontWeight: "700",
  },
  submitButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 20,
    elevation: 2,
  },
  submitButtonDisabled: {
    backgroundColor: colors.primary,
    opacity: 0.6,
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
