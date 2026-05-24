import React from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { useNavigation } from '@react-navigation/native';
import {
  Settings,
  LogOut,
  Heart,
  Award,
  ChevronRight,
} from 'lucide-react-native';

import { profileData } from '../data/profiledata';
import { colors } from '../../assets/theme';

export default function ProfileScreen() {
  const navigation = useNavigation();
  const menuItems = [
    { id: 'password', label: 'Ganti Password', icon: Settings, route: 'ChangePassword' },
    { id: 'saved', label: 'Destinasi Tersimpan', icon: Heart, route: 'Saved' },
    { id: 'achievements', label: 'Pencapaian', icon: Award, route: 'Achievement' },
    { id: 'settings', label: 'Pengaturan', icon: Settings, route: 'Settings' },
    { id: 'logout', label: 'Keluar', icon: LogOut, route: null },
  ];

  const handleMenuPress = (item) => {
    if (item.route) {
      navigation.navigate(item.route);
    } else if (item.id === 'logout') {
      // Tambahkan logout logic di sini jika diperlukan
      alert('Fitur logout akan diimplementasikan');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={colors.bgLight} />

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Profile Card */}
        <View style={styles.profileCard}>
          <View style={styles.photoContainer}>
            <Image
              source={profileData.photo}
              style={styles.profilePhoto}
              contentFit="cover"
            />
          </View>

          <Text style={styles.profileName}>{profileData.name}</Text>
          <Text style={styles.profileUsername}>{profileData.username}</Text>
          <Text style={styles.profileBio}>{profileData.bio}</Text>

          {/* Statistik */}
          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{profileData.stats.posted}</Text>
              <Text style={styles.statLabel}>Kunjungan</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{profileData.stats.following}</Text>
              <Text style={styles.statLabel}>Rencana</Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statNumber}>{profileData.stats.follower}</Text>
              <Text style={styles.statLabel}>Rating</Text>
            </View>
          </View>

          <TouchableOpacity 
            style={styles.editButton} 
            activeOpacity={0.8}
            onPress={() => navigation.navigate('EditProfile')}
          >
            <Text style={styles.editButtonText}>Edit Profil</Text>
          </TouchableOpacity>
        </View>

        {/* Menu */}
        <View style={styles.menuSection}>
          <Text style={styles.menuTitle}>Pengaturan & Lainnya</Text>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.menuItem}
                activeOpacity={0.7}
                onPress={() => handleMenuPress(item)}
              >
                <View style={styles.menuItemContent}>
                  <Icon size={18} color={colors.primary} />
                  <Text style={styles.menuLabel}>{item.label}</Text>
                </View>
                <ChevronRight size={18} color={colors.textSecondary} />
              </TouchableOpacity>
            );
          })}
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
  profileCard: {
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 16,
    marginHorizontal: 16,
    marginVertical: 16,
    elevation: 3,
  },
  photoContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  profilePhoto: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 2,
    borderColor: colors.primary,
    elevation: 2,
  },
  profileName: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 4,
  },
  profileUsername: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    textAlign: 'center',
    marginBottom: 8,
  },
  profileBio: {
    fontSize: 12,
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: 16,
    marginBottom: 16,
    fontWeight: '400',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: colors.border,
  },
  statBox: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  statLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  editButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    elevation: 2,
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.white,
  },
  menuSection: {
    marginHorizontal: 16,
    marginVertical: 16,
    marginBottom: 20,
  },
  menuTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  menuItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: colors.white,
    borderRadius: 10,
    marginBottom: 8,
    elevation: 1,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  menuLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
  },
});
