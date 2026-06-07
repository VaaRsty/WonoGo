import { useEffect } from "react";
import { Image, StatusBar, StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import supabase from "../lib/supabase";

/**
 * SplashScreen - Halaman pembuka aplikasi
 * Menampilkan logo WonoGo! selama 1.5 detik kemudian redirect ke Login atau MainApp jika sudah login
 */
export default function SplashScreen({ navigation }) {
  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        
        // Wait at least 1.5 seconds total for branding visibility
        setTimeout(() => {
          if (session) {
            navigation.replace("MainApp");
          } else {
            navigation.replace("Login");
          }
        }, 1500);
      } catch (err) {
        console.error("[SplashScreen] Session check error:", err);
        setTimeout(() => {
          navigation.replace("Login");
        }, 1500);
      }
    };

    checkSession();
  }, [navigation]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <View style={styles.container}>
        {/* Logo/Brand Image */}
        <Image source={require("../../assets/images/wonogo/wonogo_logo.png")} style={styles.logo} resizeMode="contain" />

        {/* Brand Name */}
        <View style={styles.textContainer}>{/* Placeholder text - bisa diganti dengan Image jika ada logo text */}</View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
  },
  logo: {
    width: 380,
    height: 380,
  },
  textContainer: {
    marginTop: 20,
  },
});
