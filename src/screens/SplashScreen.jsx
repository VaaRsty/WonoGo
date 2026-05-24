import React, { useEffect } from 'react';
import {
  StatusBar,
  StyleSheet,
  View,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors } from '../../assets/theme';

/**
 * SplashScreen - Halaman pembuka aplikasi
 * Menampilkan logo WonoGo! selama 1.5 detik kemudian redirect ke Login
 */
export default function SplashScreen({ navigation }) {
  useEffect(() => {
    /**
     * Timer untuk auto-redirect ke LoginScreen setelah 1.5 detik
     * Memberikan waktu kepada user untuk melihat branding logo
     */
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.container}>
        {/* Logo/Brand Image */}
        <Image
          source={require('../../assets/images/wonogo/wonogo_logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />

        {/* Brand Name */}
        <View style={styles.textContainer}>
          {/* Placeholder text - bisa diganti dengan Image jika ada logo text */}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  logo: {
    width: 380,
    height: 380,
  },
  textContainer: {
    marginTop: 20,
  },
});
