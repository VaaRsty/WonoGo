import { useNavigation, useRoute } from "@react-navigation/native";
import * as FileSystem from "expo-file-system";
import * as ImagePicker from "expo-image-picker";
import { ChevronLeft, Image as ImageIcon, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Image, ScrollView, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors } from "../../assets/theme";

const CATEGORIES = [
  { id: "Alam", label: "Alam" },
  { id: "Candi", label: "Candi" },
  { id: "Festival", label: "Festival" },
  { id: "Kuliner", label: "Kuliner" },
  { id: "Budaya", label: "Budaya" },
];

/**
 * EditBlogForm - Screen untuk mengedit destinasi wisata
 * Menggunakan TextInput dengan multiline untuk judul dan konten
 * Menyediakan kategori picker untuk memilih tipe wisata
 * Menyediakan tombol delete untuk menghapus destinasi
 */
export default function EditBlogForm() {
  const navigation = useNavigation();
  const route = useRoute();
  const { destinationId } = route.params || {};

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
  });

  /**
   * State untuk mengelola loading state saat fetch dan submit
   */
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState(null);

  /**
   * ===== API: Fungsi untuk fetch destinasi yang akan diedit =====
   * Method: GET
   * Endpoint: /api/blogs/:id
   * Melakukan:
   * - Fetch data destinasi berdasarkan ID
   * - Pre-fill form dengan data yang ada
   * - Error handling jika data tidak ditemukan
   */
  useEffect(() => {
    const fetchBlogData = async () => {
      try {
        setIsLoading(true);
        setError(null);

        if (!destinationId) {
          throw new Error("ID destinasi tidak ditemukan");
        }

        // ===== GET Request untuk mengambil data destinasi yang akan diedit =====
        const response = await fetch(`https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/${destinationId}`);

        if (!response.ok) {
          throw new Error(`HTTP Error: ${response.status}`);
        }

        const data = await response.json();

        // Pre-fill form dengan data dari server (sesuai schema MockAPI)
        setFormData({
          title: data.title || "",
          description: data.description || "",
          category: data.category || "Alam",
          image: null,
          openTime: data.openTime || "08:00 - 17:00",
          price: data.price || "Rp 0",
          rating: data.rating || 5,
          reviews: data.reviews || 0,
          totalComments: data.totalComments || 0,
        });
      } catch (err) {
        console.error("Error fetching blog data:", err);
        setError(err.message);
        Alert.alert("Error", `Gagal memuat data: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBlogData();
  }, [destinationId]);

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
        mediaTypes: [ImagePicker.MediaType.IMAGE],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.8,
      });

      if (!result.canceled) {
        const imageUri = result.assets[0].uri;

        // ===== Convert image ke Base64 untuk MockAPI =====
        const base64 = await FileSystem.readAsStringAsync(imageUri, {
          encoding: FileSystem.EncodingType.Base64,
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
   * Callback untuk handle update/edit destinasi
   * Method: PUT
   * Endpoint: PUT /blogs/:id
   * ===== Sesuai Schema MockAPI =====
   */
  const handleUpdate = async () => {
    if (!formData.title.trim() || !formData.description.trim() || !formData.openTime.trim() || !formData.price.trim()) {
      Alert.alert("Error", "Semua field harus diisi!");
      return;
    }

    try {
      setIsSubmitting(true);

      /**
       * ===== PUT Request: Mengirim update destinasi ke server =====
       * Endpoint: PUT /blogs/:id
       * Body: {title, category, description, image, openTime, price, rating, reviews, totalComments, createdAt}
       */
      console.log("[EditBlogForm] Updating data at MockAPI:", formData);
      const response = await fetch(`https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/${destinationId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      const result = await response.json();

      // Tampilkan success message
      Alert.alert("Sukses", `Destinasi "${formData.title}" telah diperbarui!`);

      // Kembali ke halaman sebelumnya
      navigation.goBack();
    } catch (err) {
      console.error("Error updating blog:", err);
      Alert.alert("Gagal", `Terjadi kesalahan saat memperbarui destinasi: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  /**
   * Callback untuk handle delete destinasi dengan konfirmasi terlebih dahulu
   * Method: DELETE
   * Endpoint: /api/blogs/:id
   * PENTING: Alert konfirmasi SEBELUM mengirim DELETE request
   */
  const handleDelete = () => {
    // ===== Alert Confirmation: Meminta konfirmasi dari user sebelum delete =====
    Alert.alert("Hapus Destinasi", `Apakah Anda yakin ingin menghapus "${formData.title}"? Tindakan ini tidak dapat dibatalkan.`, [
      {
        text: "Batal",
        onPress: () => console.log("Delete cancelled"),
        style: "cancel",
      },
      {
        text: "Hapus",
        onPress: performDelete,
        style: "destructive",
      },
    ]);
  };

  /**
   * Perform delete operation setelah user confirm
   */
  const performDelete = async () => {
    try {
      setIsDeleting(true);

      /**
       * ===== DELETE Request: Menghapus destinasi dari server =====
       * Endpoint: DELETE /blogs/:id
       * Catatan: Konfirmasi sudah ditampilkan sebelumnya di handleDelete
       */
      const response = await fetch(`https://6a13214978d0434e0d5dd3a4.mockapi.io/blogs/${destinationId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
      }

      // Tampilkan success message
      Alert.alert("Sukses", "Destinasi telah dihapus!", [
        {
          text: "OK",
          onPress: () => navigation.goBack(),
        },
      ]);
    } catch (err) {
      console.error("Error deleting blog:", err);
      Alert.alert("Gagal", `Terjadi kesalahan saat menghapus destinasi: ${err.message}`);
    } finally {
      setIsDeleting(false);
    }
  };

  // Loading state untuk fetch data awal
  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Memuat destinasi...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.textPrimary} strokeWidth={2.5} />
          </TouchableOpacity>
          <Text style={styles.title}>Edit Destinasi</Text>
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

          {/* Tombol Update */}
          <TouchableOpacity style={[styles.updateButton, isSubmitting && styles.updateButtonDisabled]} onPress={handleUpdate} activeOpacity={0.8} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <ActivityIndicator size="small" color={colors.white} style={{ marginRight: 8 }} />
                <Text style={styles.updateButtonText}>Menyimpan...</Text>
              </>
            ) : (
              <Text style={styles.updateButtonText}>Simpan Perubahan</Text>
            )}
          </TouchableOpacity>

          {/* Tombol Delete */}
          <TouchableOpacity style={[styles.deleteButton, isDeleting && styles.deleteButtonDisabled]} onPress={handleDelete} activeOpacity={0.8} disabled={isDeleting}>
            {isDeleting ? (
              <>
                <ActivityIndicator size="small" color={colors.danger} style={{ marginRight: 8 }} />
                <Text style={styles.deleteButtonText}>Menghapus...</Text>
              </>
            ) : (
              <>
                <Trash2 size={16} color={colors.danger} style={{ marginRight: 8 }} />
                <Text style={styles.deleteButtonText}>Hapus Destinasi</Text>
              </>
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
  },
  backButton: {
    marginRight: 12,
    padding: 6,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.textPrimary,
    flex: 1,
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
    fontSize: 14,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.textPrimary,
    backgroundColor: colors.white,
  },
  titleInput: {
    minHeight: 60,
  },
  contentInput: {
    minHeight: 120,
  },
  categoryContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  categoryButton: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    backgroundColor: colors.white,
  },
  categoryButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  categoryButtonText: {
    fontSize: 13,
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
  updateButton: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 20,
    elevation: 2,
  },
  updateButtonDisabled: {
    backgroundColor: colors.primary,
    opacity: 0.6,
  },
  updateButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.white,
  },
  deleteButton: {
    backgroundColor: "#FEE2E2",
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 12,
    borderWidth: 1,
    borderColor: colors.danger,
  },
  deleteButtonDisabled: {
    opacity: 0.6,
  },
  deleteButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.danger,
  },
  // ===== Loading State Styles =====
  loadingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 13,
    color: colors.textSecondary,
    fontWeight: "600",
  },
  spacer: {
    height: 20,
  },
});
