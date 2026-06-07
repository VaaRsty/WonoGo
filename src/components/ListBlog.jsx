import { StyleSheet, Text, View } from 'react-native';

import { blogs } from '../data/blogs';
import { colors, fontType } from '../../assets/theme';
import ItemSmall from './ItemSmall';

export default function ListBlog({ data = [] }) {
  const remainingBlogs = data.length > 0 ? data : blogs;

  return (
    <View style={styles.wrapper}>
      <Text style={styles.sectionTitle}>Blog Terbaru</Text>
      <View style={styles.verticalList}>
        {remainingBlogs.map((item) => (
          <ItemSmall key={item.id} item={item} />
        ))}
      </View>
      <View style={styles.bottomSpacing} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Menyusun blok daftar destinasi secara vertikal dari sorotan ke rekomendasi.
  wrapper: {
    gap: 16,
  },
  // Memberi penegasan visual pada judul section daftar.
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
    lineHeight: 24,
  },
  // Menata list vertikal agar antar kartu tidak saling menempel.
  verticalList: {
    gap: 14,
  },
  // Menyediakan ruang bawah supaya scroll terasa lebih nyaman.
  bottomSpacing: {
    height: 24,
  },
});
