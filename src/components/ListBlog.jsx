import React, { memo } from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Calendar, MapPin, Star, Utensils } from 'lucide-react-native';

import { colors, fontType } from '../../assets/theme';

// Data dummy destinasi dan event Wonosobo 
const wisataData = [
  {
    id: '1',
    category: 'Alam',
    title: 'Bukit Sikunir',
    subtitle: 'Sunrise Terindah',
    location: 'Dieng, Wonosobo',
    schedule: 'Setiap Hari',
    rating: '4.9',
    image: require('../../assets/images/wonogo/bukit_sikunir.webp'),
  },
  {
    id: '2',
    category: 'Alam',
    title: 'Telaga Menjer',
    subtitle: 'Wisata Perahu',
    location: 'Garung, Wonosobo',
    schedule: 'Setiap Hari',
    rating: '4.8',
    image: require('../../assets/images/wonogo/telaga_menjer.webp'),
  },
  {
    id: '3',
    category: 'Candi',
    title: 'Kompleks Candi Arjuna',
    subtitle: 'Candi Hindu tertua',
    location: 'Dieng Kulon, Wonosobo',
    schedule: 'Setiap Hari',
    rating: '4.8',
    image: require('../../assets/images/wonogo/candi_arjuna.jpg'),
  },
  {
    id: '4',
    category: 'Festival',
    title: 'Dieng Culture Festival',
    subtitle: 'Ruwat Rambut Gimbal',
    location: 'Dieng, Wonosobo',
    schedule: 'Event Tahunan',
    rating: '4.9',
    image: require('../../assets/images/wonogo/dcf.jpg'),
  },
  {
    id: '5',
    category: 'Festival',
    title: 'Java Balloon Festival',
    subtitle: 'Tradisi Balon Udara Wonosobo',
    location: 'Alun-Alun Wonosobo',
    schedule: 'Event Tahunan',
    rating: '4.8',
    image: require('../../assets/images/wonogo/balon_udara.webp'),
  },
  {
    id: '6',
    category: 'Budaya',
    title: 'Tari Lengger Tapeng',
    subtitle: 'Tarian ikonik',
    location: 'Kota Wonosobo',
    schedule: 'Event Budaya',
    rating: '4.7',
    image: require('../../assets/images/wonogo/tari_lengger.jpg'),
  },
  {
    id: '7',
    category: 'Kuliner',
    title: 'Mie Ongklok Longkrang',
    subtitle: 'Kuliner legendaris',
    location: 'Pusat Kota Wonosobo',
    schedule: 'Setiap Hari',
    rating: '4.8',
    image: require('../../assets/images/wonogo/mie_ongklok.jpeg'),
  },
];

// Fungsi utilitas untuk memilih ikon utama berdasarkan kategori konten.
function getCategoryIcon(category) {
  if (category === 'Festival') {
    return <Calendar size={14} color={colors.primary} />;
  }
  if (category === 'Kuliner') {
    return <Utensils size={14} color={colors.primary} />;
  }
  return <MapPin size={14} color={colors.primary} />;
}

// Komponen kartu item yang menampilkan satu data destinasi atau event.
const WisataCard = memo(function WisataCard({ item }) {
  return (
    <TouchableOpacity activeOpacity={0.9} style={styles.card}>
      <Image source={item.image} style={styles.cardImage} resizeMode="cover" />
      <View style={styles.cardBody}>
        <View style={styles.cardHeaderRow}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <View style={styles.ratingBadge}>
            <Star size={14} color={colors.accent} />
            <Text style={styles.ratingText}>{item.rating}</Text>
          </View>
        </View>
        <Text style={styles.cardType}>
          {item.category} - {item.subtitle}
        </Text>
        <View style={styles.locationRow}>
          {getCategoryIcon(item.category)}
          <Text style={styles.locationText}>{item.location}</Text>
        </View>
        <View style={styles.scheduleRow}>
          <Calendar size={14} color={colors.textSecondary} />
          <Text style={styles.scheduleText}>{item.schedule}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
});

// Komponen utama daftar konten vertikal untuk seluruh rekomendasi WonoGo!.
export default function ListBlog() {
  return (
    <View style={styles.wrapper}>
      <Text style={styles.sectionTitle}>Daftar Destinasi & Event</Text>
      <View style={styles.verticalList}>
        {wisataData.map((item) => (
          <WisataCard key={item.id} item={item} />
        ))}
      </View>
      <View style={styles.bottomSpacing} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Blok pembungkus utama untuk section daftar.
  wrapper: {
    gap: 12,
  },
  // Blok gaya untuk judul section daftar.
  sectionTitle: {
    color: colors.textPrimary,
    fontSize: 18,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  // Blok jarak vertikal antar kartu agar mudah dipindai.
  verticalList: {
    gap: 10,
  },
  // Blok ruang bawah agar scroll terasa lebih nyaman.
  bottomSpacing: {
    height: 24,
  },
  // Blok tampilan kartu utama yang dapat ditekan.
  card: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    overflow: 'hidden',
  },
  // Blok ukuran gambar utama pada bagian atas kartu.
  cardImage: {
    width: '100%',
    height: 150,
  },
  // Blok padding konten teks dan metadata di dalam kartu.
  cardBody: {
    padding: 10,
    gap: 5,
  },
  // Blok baris judul dan nilai rating.
  cardHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
  },
  // Blok gaya judul destinasi/event.
  cardTitle: {
    flex: 1,
    color: colors.textPrimary,
    fontSize: 16,
    fontFamily: fontType.semiBold,
    fontWeight: '600',
  },
  // Blok gaya badge rating bintang.
  ratingBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    backgroundColor: colors.ratingBg,
  },
  // Blok gaya teks nilai rating.
  ratingText: {
    color: colors.textPrimary,
    fontSize: 12,
    fontFamily: fontType.medium,
  },
  // Blok gaya kategori dan subjudul item.
  cardType: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: fontType.regular,
  },
  // Blok baris lokasi dengan ikon kategori.
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  // Blok baris jadwal untuk informasi waktu event.
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  // Blok gaya teks lokasi item.
  locationText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: fontType.regular,
  },
  // Blok gaya teks jadwal item.
  scheduleText: {
    color: colors.textSecondary,
    fontSize: 12,
    fontFamily: fontType.regular,
  },
});

