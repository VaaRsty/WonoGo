import { StyleSheet, Text, View } from 'react-native';

import { colors, fontType } from '../../assets/theme';
import { blogs } from '../data/blogs';
import ItemSmall from './ItemSmall';
import ListHorizontal from './ListHorizontal';

export default function ListBlog() {
  const featuredBlogs = blogs.slice(0, 5);
  const remainingBlogs = blogs.slice(5);

  return (
    <View style={styles.wrapper}>
      <Text style={styles.sectionTitle}>Sorotan Destinasi</Text>
      {/* Props data sorotan dikirim ke ListHorizontal agar kartu horizontal dapat memakai state bookmark. */}
      <ListHorizontal data={featuredBlogs} />{/* Props data sorotan dikirim dari ListBlog ke ListHorizontal. */}
      <Text style={styles.sectionTitle}>Rekomendasi Lainnya</Text>
      <View style={styles.verticalList}>
        {/* Props item dikirim ke ItemSmall agar setiap kartu vertikal menerima data dari blogs.js. */}
        {/* Props item dari ListBlog diteruskan ke ItemSmall lewat proses map. */}
        {remainingBlogs.map((item) => (
          <ItemSmall key={item.id} item={item} />
        ))}
      </View>
      <View style={styles.bottomSpacing} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Blok pembungkus utama untuk section daftar.
  wrapper: {
    gap: 16,
  },
  // Blok gaya untuk judul section daftar.
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
    lineHeight: 24,
  },
  // Blok jarak vertikal antar kartu agar mudah dipindai.
  verticalList: {
    gap: 14,
  },
  // Blok ruang bawah agar scroll terasa lebih nyaman.
  bottomSpacing: {
    height: 24,
  },
});

