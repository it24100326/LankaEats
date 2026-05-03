import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

import { useAuth } from '../context/AuthContext.js';

// Auth Screens
import LoginScreen from '../screens/AuthScreens/LoginScreen';
import RegisterScreen from '../screens/AuthScreens/RegisterScreen';

// Menu Screens
import MenuListScreen from '../screens/MenuScreens/MenuListScreen';
import MenuDetailScreen from '../screens/MenuScreens/MenuDetailScreen';
import AdminMenuScreen from '../screens/MenuScreens/AdminMenuScreen';

// Order Screens
import OrderHistoryScreen from '../screens/OrderScreens/OrderHistoryScreen';
import OrderDetailScreen from '../screens/OrderScreens/OrderDetailScreen';
import AdminOrderScreen from '../screens/OrderScreens/AdminOrderScreen';

// Cart Screens
import CartScreen from '../screens/CartScreens/CartScreen';
import CheckoutScreen from '../screens/CartScreens/CheckoutScreen';

// Review Screens
import ReviewScreen from '../screens/ReviewScreens/ReviewScreen';
import AddReviewScreen from '../screens/ReviewScreens/AddReviewScreen';

// Delivery Screens
import DeliveryStatusScreen from '../screens/DeliveryScreens/DeliveryStatusScreen';

// Profile
import ProfileScreen from '../screens/ProfileScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

const COLORS = {
  primary: '#E63946',
  background: '#FFF8F0',
  card: '#FFFFFF',
  text: '#1A1A2E',
  muted: '#6B7280',
};

// ─── Auth Stack ───────────────────────────────────────────────
const AuthStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerShown: false,
      cardStyle: { backgroundColor: COLORS.background },
    }}
  >
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
  </Stack.Navigator>
);

// ─── Home Stack (Menu → Detail → Cart → Checkout) ─────────────
const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="MenuList" component={MenuListScreen} />
    <Stack.Screen name="MenuDetail" component={MenuDetailScreen} />
    <Stack.Screen name="Cart" component={CartScreen} />
    <Stack.Screen name="Checkout" component={CheckoutScreen} />
    <Stack.Screen name="Reviews" component={ReviewScreen} />
    <Stack.Screen name="AddReview" component={AddReviewScreen} />
    <Stack.Screen name="DeliveryStatus" component={DeliveryStatusScreen} />
  </Stack.Navigator>
);

// ─── Orders Stack ─────────────────────────────────────────────
const OrdersStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
    <Stack.Screen name="DeliveryStatus" component={DeliveryStatusScreen} />
  </Stack.Navigator>
);

// ─── Cart Stack ───────────────────────────────────────────────
const CartStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="CartMain" component={CartScreen} />
    <Stack.Screen name="Checkout" component={CheckoutScreen} />
  </Stack.Navigator>
);

// ─── Profile Stack ────────────────────────────────────────────
const ProfileStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ProfileMain" component={ProfileScreen} />
    <Stack.Screen name="AdminMenu" component={AdminMenuScreen} />
    <Stack.Screen name="AdminOrders" component={AdminOrderScreen} />
    <Stack.Screen name="OrderHistory" component={OrderHistoryScreen} />
    <Stack.Screen name="OrderDetail" component={OrderDetailScreen} />
  </Stack.Navigator>
);

// ─── Admin Stack ──────────────────────────────────────────────
const AdminStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="AdminMain" component={AdminMenuScreen} />
    <Stack.Screen name="AdminOrders" component={AdminOrderScreen} />
  </Stack.Navigator>
);

// ─── Tab Icon Component ──────────────────────────────────────
const TabIcon = ({ emoji, label, focused, color }) => (
  <View style={tabStyles.iconContainer}>
    <Text style={[tabStyles.emoji, focused && { transform: [{ scale: 1.15 }] }]}>
      {emoji}
    </Text>
    <Text style={[tabStyles.label, { color }]} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

// ─── Main Tab Navigator ───────────────────────────────────────
const MainTabs = ({ cartCount }) => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarStyle: {
        backgroundColor: COLORS.card,
        borderTopWidth: 0,
        elevation: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        height: 64,
        paddingBottom: 8,
      },
      tabBarActiveTintColor: COLORS.primary,
      tabBarInactiveTintColor: COLORS.muted,
      tabBarShowLabel: false,
    }}
  >
    <Tab.Screen
      name="HomeTab"
      component={HomeStack}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon emoji="🏠" label="Home" focused={focused} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="OrdersTab"
      component={OrdersStack}
      options={{
        unmountOnBlur: true,
        tabBarIcon: ({ focused, color }) => (
          <TabIcon emoji="📦" label="Orders" focused={focused} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="CartTab"
      component={CartStack}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon emoji="🛒" label="Cart" focused={focused} color={color} />
        ),
      }}
    />
    <Tab.Screen
      name="ProfileTab"
      component={ProfileStack}
      options={{
        tabBarIcon: ({ focused, color }) => (
          <TabIcon emoji="👤" label="Profile" focused={focused} color={color} />
        ),
      }}
    />
    {useAuth().isAdmin && (
      <Tab.Screen
        name="AdminTab"
        component={AdminStack}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon emoji="🔧" label="Admin" focused={focused} color={color} />
          ),
        }}
      />
    )}
  </Tab.Navigator>
);

// ─── Root Navigator ───────────────────────────────────────────
const AppNavigator = () => {
  const { isLoggedIn, loading } = useAuth();

  if (loading) {
    return (
      <View style={rootStyles.splash}>
        <View style={rootStyles.logoCircle}>
          <Text style={rootStyles.logoEmoji}>🍛</Text>
        </View>
        <Text style={rootStyles.brand}>LankaEats</Text>
        <ActivityIndicator color={COLORS.primary} style={{ marginTop: 24 }} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isLoggedIn ? <MainTabs /> : <AuthStack />}
    </NavigationContainer>
  );
};

const tabStyles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 6,
    minWidth: 60,
  },
  emoji: { fontSize: 22 },
  label: { fontSize: 10, fontWeight: '700', marginTop: 2 },
});

const rootStyles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
    marginBottom: 16,
  },
  logoEmoji: { fontSize: 50 },
  brand: {
    fontSize: 38,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: -1,
  },
});

export default AppNavigator;
