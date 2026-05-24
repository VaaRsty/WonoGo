import React, { useState } from 'react';
import {
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ChevronLeft,
  Bell,
  Moon,
  Globe,
  ShieldCheck,
  Info,
  ChevronRight,
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { colors } from '../../assets/theme';

/**
 * SettingsScreen - Halaman Pengaturan
 * Menampilkan opsi pengaturan aplikasi seperti notifikasi, tema, bahasa, dll
 */
export default function SettingsScreen() {
  const navigation = useNavigation();

  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [offlineMode, setOfflineMode] = useState(false);

  const settingsSections = [
    {
      title: 'Notifikasi & Suara',
      items: [
        {
          id: 'notifications',
          label: 'Notifikasi Push',
          description: 'Terima update tentang destinasi baru',
          type: 'toggle',
          icon: Bell,
          value: notifications,
          onToggle: setNotifications,
        },
      ],
    },
    {
      title: 'Tampilan',
      items: [
        {
          id: 'darkMode',
          label: 'Mode Gelap',
          description: 'Gunakan tema gelap untuk mata lebih nyaman',
          type: 'toggle',
          icon: Moon,
          value: darkMode,
          onToggle: setDarkMode,
        },
      ],
    },
    {
      title: 'Data & Privasi',
      items: [
        {
          id: 'offlineMode',
          label: 'Mode Offline',
          description: 'Gunakan cache data lokal',
          type: 'toggle',
          icon: Globe,
          value: offlineMode,
          onToggle: setOfflineMode,
        },
        {
          id: 'privacy',
          label: 'Kebijakan Privasi',
          type: 'link',
          icon: ShieldCheck,
        },
      ],
    },
    {
      title: 'Tentang Aplikasi',
      items: [
        {
          id: 'version',
          label: 'Versi Aplikasi',
          value: '1.0.0',
          type: 'info',
          icon: Info,
        },
      ],
    },
  ];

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
          <View style={styles.headerContent}>
            <Text style={styles.title}>Pengaturan</Text>
          </View>
        </View>

        {/* Settings */}
        <ScrollView
          style={styles.listContainer}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {settingsSections.map((section, sectionIdx) => (
            <View key={sectionIdx} style={styles.section}>
              <Text style={styles.sectionTitle}>{section.title}</Text>

              {section.items.map((item, itemIdx) => {
                const IconComponent = item.icon;
                const isLast = itemIdx === section.items.length - 1;

                if (item.type === 'toggle') {
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.settingItem,
                        !isLast && styles.settingItemBorder,
                      ]}
                    >
                      <View style={styles.settingItemLeft}>
                        <IconComponent
                          size={20}
                          color={colors.primary}
                          style={styles.settingIcon}
                        />
                        <View style={styles.settingContent}>
                          <Text style={styles.settingLabel}>{item.label}</Text>
                          <Text style={styles.settingDescription}>
                            {item.description}
                          </Text>
                        </View>
                      </View>
                      <Switch
                        value={item.value}
                        onValueChange={item.onToggle}
                        trackColor={{
                          false: colors.border,
                          true: colors.primary,
                        }}
                        thumbColor={colors.white}
                      />
                    </View>
                  );
                } else if (item.type === 'link') {
                  return (
                    <TouchableOpacity
                      key={item.id}
                      style={[
                        styles.settingItem,
                        !isLast && styles.settingItemBorder,
                      ]}
                      activeOpacity={0.7}
                    >
                      <View style={styles.settingItemLeft}>
                        <IconComponent
                          size={20}
                          color={colors.primary}
                          style={styles.settingIcon}
                        />
                        <Text style={styles.settingLabel}>{item.label}</Text>
                      </View>
                      <ChevronRight
                        size={18}
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  );
                } else if (item.type === 'info') {
                  return (
                    <View
                      key={item.id}
                      style={[
                        styles.settingItem,
                        !isLast && styles.settingItemBorder,
                      ]}
                    >
                      <View style={styles.settingItemLeft}>
                        <IconComponent
                          size={20}
                          color={colors.primary}
                          style={styles.settingIcon}
                        />
                        <Text style={styles.settingLabel}>{item.label}</Text>
                      </View>
                      <Text style={styles.settingValue}>{item.value}</Text>
                    </View>
                  );
                }
              })}
            </View>
          ))}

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
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  listContainer: {
    flex: 1,
    paddingVertical: 12,
  },
  section: {
    marginBottom: 12,
    backgroundColor: colors.white,
    marginHorizontal: 0,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    paddingVertical: 10,
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  settingItemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  settingItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  settingIcon: {
    width: 20,
  },
  settingContent: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  settingDescription: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  settingValue: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  spacer: {
    height: 20,
  },
});
