import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { Home, MapPin, Search, User } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Keyboard } from "react-native";

import AchievementScreen from "../screens/AchievementScreen";
import AddBlogForm from "../screens/AddBlogForm";
import AddReviewScreen from "../screens/AddReviewScreen";
import ChangePasswordScreen from "../screens/ChangePasswordScreen";
import DetailScreen from "../screens/DetailScreen";
import EditBlogForm from "../screens/EditBlogForm";
import EditProfileScreen from "../screens/EditProfileScreen";
import ExploreScreen from "../screens/ExploreScreen";
import HomeScreen from "../screens/HomeScreen";
import ItineraryScreen from "../screens/ItineraryScreen";
import LoginScreen from "../screens/LoginScreen";
import ProfileScreen from "../screens/ProfileScreen";
import RegisterScreen from "../screens/RegisterScreen";
import SavedScreen from "../screens/SavedScreen";
import SearchPage from "../screens/SearchPage";
import SettingsScreen from "../screens/SettingsScreen";
import SplashScreen from "../screens/SplashScreen";

import { colors } from "../../assets/theme";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

/**
 * MainApp - Komponen navigasi tab bawah untuk menu utama
 * Menampilkan 4 tab utama: Home, Explore, Itinerary, dan Profile
 * Setiap tab memiliki ikon dari lucide-react-native
 * Tab bar akan disembunyikan ketika keyboard muncul
 */
const MainApp = () => {
  // State untuk tracking keyboard visibility
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  // Mendeteksi keyboard show/hide events
  useEffect(() => {
    // Listener ketika keyboard akan muncul
    const keyboardWillShow = Keyboard.addListener("keyboardWillShow", () => {
      setKeyboardVisible(true);
    });

    // Listener ketika keyboard akan hilang
    const keyboardWillHide = Keyboard.addListener("keyboardWillHide", () => {
      setKeyboardVisible(false);
    });

    // Fallback untuk Android (karena tidak ada keyboardWillShow/Hide)
    const keyboardDidShow = Keyboard.addListener("keyboardDidShow", () => {
      setKeyboardVisible(true);
    });

    const keyboardDidHide = Keyboard.addListener("keyboardDidHide", () => {
      setKeyboardVisible(false);
    });

    // Cleanup listeners
    return () => {
      keyboardWillShow?.remove();
      keyboardWillHide?.remove();
      keyboardDidShow?.remove();
      keyboardDidHide?.remove();
    };
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let icon;

          if (route.name === "Home") {
            icon = <Home size={size} color={color} />;
          } else if (route.name === "Explore") {
            icon = <Search size={size} color={color} />;
          } else if (route.name === "Itinerary") {
            icon = <MapPin size={size} color={color} />;
          } else if (route.name === "Profile") {
            icon = <User size={size} color={color} />;
          }

          return icon;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        // Conditional styling: sembunyikan tab bar ketika keyboard muncul
        tabBarStyle: keyboardVisible
          ? { display: "none" } // Keyboard muncul - tab bar disembunyikan
          : {
              // Keyboard tidak muncul - tampilkan tab bar dengan style normal
              borderTopColor: colors.border,
              borderTopWidth: 1,
              backgroundColor: colors.white,
              elevation: 8,
              paddingBottom: 8,
              paddingTop: 12,
              height: 60,
            },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "500",
          marginTop: 4,
        },
      })}
    >
      {/* Tab Home - Menampilkan halaman utama */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: "Beranda",
        }}
      />

      {/* Tab Explore - Menampilkan halaman eksplorasi dengan filter */}
      <Tab.Screen
        name="Explore"
        component={ExploreScreen}
        options={{
          tabBarLabel: "Jelajahi",
        }}
      />

      {/* Tab Itinerary - Menampilkan rencana perjalanan yang disimpan */}
      <Tab.Screen
        name="Itinerary"
        component={ItineraryScreen}
        options={{
          tabBarLabel: "Rencana",
        }}
      />

      {/* Tab Profile - Menampilkan profil pengguna */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: "Profil",
        }}
      />
    </Tab.Navigator>
  );
};

/**
 * Router - Komponen navigasi stack utama
 * Menangani navigasi antara MainApp dan DetailScreen
 * Detail Screen dibuka ketika pengguna meng-klik kartu destinasi
 */
export const Router = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animationEnabled: true,
          cardStyle: { backgroundColor: "white" },
        }}
        initialRouteName="SplashScreen"
      >
        {/* ===== AUTHENTICATION FLOW ===== */}
        {/* Splash Screen - Halaman pembuka aplikasi */}
        <Stack.Screen
          name="SplashScreen"
          component={SplashScreen}
          options={{
            animationEnabled: false,
          }}
        />

        {/* Login Screen - Halaman login */}
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{
            animationEnabled: true,
          }}
        />

        {/* Register Screen - Halaman registrasi */}
        <Stack.Screen
          name="Register"
          component={RegisterScreen}
          options={{
            animationEnabled: true,
          }}
        />

        {/* ===== MAIN APP FLOW ===== */}
        {/* Stack utama dengan Bottom Tab Navigator */}
        <Stack.Screen
          name="MainApp"
          component={MainApp}
          options={{
            animationEnabled: false,
          }}
        />

        {/* Detail Screen - Halaman detail destinasi */}
        <Stack.Screen
          name="DetailScreen"
          component={DetailScreen}
          options={{
            presentation: "card",
            animationEnabled: true,
          }}
        />

        {/* Search Page - Halaman pencarian */}
        <Stack.Screen
          name="SearchPage"
          component={SearchPage}
          options={{
            headerShown: false,
          }}
        />

        {/* Add Blog Form - Form tambah destinasi */}
        <Stack.Screen
          name="AddBlog"
          component={AddBlogForm}
          options={{
            headerShown: false,
          }}
        />

        {/* Edit Blog Form - Form edit destinasi dengan fitur delete */}
        <Stack.Screen
          name="EditBlog"
          component={EditBlogForm}
          options={{
            headerShown: false,
          }}
        />

        {/* Add Review Screen - Form tambah review destinasi */}
        <Stack.Screen
          name="AddReview"
          component={AddReviewScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Edit Profile Screen - Edit profil user */}
        <Stack.Screen
          name="EditProfile"
          component={EditProfileScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Change Password Screen - Ganti password user */}
        <Stack.Screen
          name="ChangePassword"
          component={ChangePasswordScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Saved Screen - Destinasi tersimpan */}
        <Stack.Screen
          name="Saved"
          component={SavedScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Achievement Screen - Halaman pencapaian */}
        <Stack.Screen
          name="Achievement"
          component={AchievementScreen}
          options={{
            headerShown: false,
          }}
        />

        {/* Settings Screen - Halaman pengaturan */}
        <Stack.Screen
          name="Settings"
          component={SettingsScreen}
          options={{
            headerShown: false,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Router;
