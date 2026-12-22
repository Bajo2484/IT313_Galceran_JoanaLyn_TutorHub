
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import SessionsScreen from "./screens/SessionsScreen";
import MyBookingsScreen from "./screens/MyBookingsScreen";
import ProfileScreen from "./screens/ProfileScreen";

import { useAuth } from "./context/AuthContext";
import { useMyBookings } from "./hooks/useMyBookings";

export type MainTabParamList = {
  Sessions: undefined;
  "My Bookings": undefined;
  Profile: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabs() {
  const { session } = useAuth();
  const insets = useSafeAreaInsets();

  const { data: bookings = [] } = useMyBookings(
    session?.user.id
  );

  const bookingCount = bookings.length;

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: "#BE185D",
        },

        headerTintColor: "#FFFFFF",

        headerTitleStyle: {
          fontWeight: "bold",
        },

        tabBarActiveTintColor: "#BE185D",
        tabBarInactiveTintColor: "#888888",

        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#FBCFE8",
          borderTopWidth: 1,
          height: 64 + insets.bottom,
          paddingTop: 8,
          paddingBottom: Math.max(insets.bottom, 8),
        },

        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginBottom: 2,
        },

        tabBarBadgeStyle: {
          backgroundColor: "#DC2626",
          color: "#FFFFFF",
          fontSize: 10,
          fontWeight: "bold",
        },
      }}
    >
      <Tab.Screen
        name="Sessions"
        component={SessionsScreen}
        options={{
          title: "TutorHub",
          tabBarLabel: "Sessions",
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? "people" : "people-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="My Bookings"
        component={MyBookingsScreen}
        options={{
          title: "My Bookings",
          tabBarLabel: "My Bookings",
          tabBarBadge:
            bookingCount > 0 ? bookingCount : undefined,
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? "calendar" : "calendar-outline"}
              size={size}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          title: "My Profile",
          tabBarLabel: "Profile",
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={
                focused
                  ? "person-circle"
                  : "person-circle-outline"
              }
              size={size}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
