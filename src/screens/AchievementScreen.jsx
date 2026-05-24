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
import { ChevronLeft, Award, Zap, Globe, Camera } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { colors } from '../../assets/theme';

/**
 * AchievementScreen - Halaman Pencapaian User
 * Menampilkan badge/achievement yang sudah dicapai user
 */
export default function AchievementScreen() {
  const navigation = useNavigation();

  const achievements = [
    {
      id: 1,
      title: 'Petualang Pemula',
      description: 'Kunjungi 5 destinasi',
      icon: Globe,
      completed: true,
      progress: '5/5',
    },
    {
      id: 2,
      title: 'Pengambil Foto Profesional',
      description: 'Upload 10 foto destinasi',
      icon: Camera,
      completed: false,
      progress: '3/10',
    },
    {
      id: 3,
      title: 'Petualang Sejati',
      description: 'Kunjungi 25 destinasi',
      icon: Award,
      completed: false,
      progress: '5/25',
    },
    {
      id: 4,
      title: 'Pemberi Rating',
      description: 'Beri rating pada 20 destinasi',
      icon: Zap,
      completed: true,
      progress: '20/20',
    },
  ];

  const completedCount = achievements.filter((a) => a.completed).length;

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
            <Text style={styles.title}>Pencapaian</Text>
            <Text style={styles.subtitle}>
              {completedCount} dari {achievements.length} achievement
            </Text>
          </View>
        </View>

        {/* Progress Bar */}
        <View style={styles.progressSection}>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${(completedCount / achievements.length) * 100}%`,
                },
              ]}
            />
          </View>
          <Text style={styles.progressText}>
            {Math.round((completedCount / achievements.length) * 100)}% Tercapai
          </Text>
        </View>

        {/* Daftar Achievement */}
        <ScrollView
          style={styles.listContainer}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {achievements.map((achievement) => {
            const IconComponent = achievement.icon;
            return (
              <View
                key={achievement.id}
                style={[
                  styles.achievementCard,
                  achievement.completed && styles.achievementCardCompleted,
                ]}
              >
                <View
                  style={[
                    styles.iconContainer,
                    achievement.completed && styles.iconContainerCompleted,
                  ]}
                >
                  <IconComponent
                    size={24}
                    color={
                      achievement.completed ? colors.white : colors.textSecondary
                    }
                  />
                </View>

                <View style={styles.contentContainer}>
                  <Text style={styles.achievementTitle}>
                    {achievement.title}
                  </Text>
                  <Text style={styles.achievementDescription}>
                    {achievement.description}
                  </Text>
                </View>

                <View style={styles.progressIndicator}>
                  <Text
                    style={[
                      styles.progressIndicatorText,
                      achievement.completed &&
                        styles.progressIndicatorTextCompleted,
                    ]}
                  >
                    {achievement.progress}
                  </Text>
                </View>
              </View>
            );
          })}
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
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  progressSection: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    backgroundColor: colors.white,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  progressBar: {
    height: 8,
    backgroundColor: colors.border,
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 4,
  },
  progressText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  achievementCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    gap: 12,
  },
  achievementCardCompleted: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.bgLight,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerCompleted: {
    backgroundColor: colors.white,
  },
  contentContainer: {
    flex: 1,
  },
  achievementTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 2,
  },
  achievementDescription: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '400',
  },
  progressIndicator: {
    backgroundColor: colors.bgLight,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  progressIndicatorText: {
    fontSize: 11,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  progressIndicatorTextCompleted: {
    color: colors.primary,
  },
  spacer: {
    height: 20,
  },
});
