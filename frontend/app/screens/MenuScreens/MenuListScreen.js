import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  SafeAreaView,
  Dimensions,
  Image,
  Platform,
  StatusBar,
} from 'react-native';
import api from '../../services/api';
import FoodCard from '../../components/FoodCard';
import { useCart } from '../../context/CartContext.js';
import { useAuth } from '../../context/AuthContext.js';

const { width } = Dimensions.get('window');

const COLORS = {
  primary: '#E63946',
  primaryDark: '#C62828',
  secondary: '#F4A261',
  accent: '#2A9D8F',
  background: '#FFF8F0',
  text: '#1A1A2E',
  muted: '#6B7280',
  card: '#FFFFFF',
  gold: '#F59E0B',
};

const CATEGORIES = [
  { key: 'All', emoji: '🍽️', label: 'All' },
  { key: 'Rice', emoji: '🍚', label: 'Rice' },
  { key: 'Curry', emoji: '🍛', label: 'Curry' },
  { key: 'Kottu', emoji: '🥘', label: 'Kottu' },
  { key: 'Hoppers', emoji: '🫓', label: 'Hoppers' },
  { key: 'Seafood', emoji: '🦐', label: 'Seafood' },
  { key: 'Dessert', emoji: '🍮', label: 'Dessert' },
  { key: 'Drinks', emoji: '🥥', label: 'Drinks' },
];

const PROMO_BANNERS = [
  {
    id: '1',
    title: '🔥 Special Offer',
    subtitle: 'Get 20% OFF on your first order!',
    bg: '#E63946',
    accent: '#FF6B7A',
    code: 'WELCOME20',
  },
  {
    id: '2',
    title: '🦐 Seafood Festival',
    subtitle: 'Fresh catches from Negombo coast',
    bg: '#2A9D8F',
    accent: '#4ECDC4',
    code: 'SEAFOOD',
  },
  {
    id: '3',
    title: '🍛 Lunch Combo',
    subtitle: 'Rice & Curry + Drink from LKR 499',
    bg: '#F4A261',
    accent: '#FBBF24',
    code: 'LUNCH499',
  },
];

const MenuListScreen = ({ navigation }) => {
  const { cartCount } = useCart();
  const { user } = useAuth();
  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [error, setError] = useState('');
  const [activeBanner, setActiveBanner] = useState(0);

  const fetchMenu = useCallback(async (category = selectedCategory, search = searchText) => {
    try {
      setError('');
      const params = {};
      if (category !== 'All') params.category = category;
      if (search.trim()) params.search = search.trim();
      const response = await api.get('/menu', { params });
      setMenuItems(response.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load menu. Check your connection.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchMenu(selectedCategory, searchText);
  }, [selectedCategory]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchMenu(selectedCategory, searchText);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  // Auto-rotate banners
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveBanner((prev) => (prev + 1) % PROMO_BANNERS.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchMenu(selectedCategory, searchText);
  };

  const renderFoodCard = ({ item }) => (
    <FoodCard
      item={item}
      onPress={() => navigation.navigate('MenuDetail', { itemId: item._id })}
    />
  );

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  const ListHeader = () => (
    <View>
      {/* Promotional Banner */}
      <View style={styles.promoBanner}>
        {PROMO_BANNERS.map((banner, index) => (
          <View
            key={banner.id}
            style={[
              styles.promoCard,
              {
                backgroundColor: banner.bg,
                display: index === activeBanner ? 'flex' : 'none',
              },
            ]}
          >
            <View style={styles.promoContent}>
              <Text style={styles.promoTitle}>{banner.title}</Text>
              <Text style={styles.promoSubtitle}>{banner.subtitle}</Text>
              <View style={styles.promoCodeBadge}>
                <Text style={styles.promoCodeText}>Use: {banner.code}</Text>
              </View>
            </View>
            <View style={[styles.promoCircle, { backgroundColor: banner.accent }]}>
              <Text style={styles.promoEmoji}>🍛</Text>
            </View>
          </View>
        ))}
        {/* Banner Dots */}
        <View style={styles.promoDots}>
          {PROMO_BANNERS.map((_, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => setActiveBanner(index)}
            >
              <View
                style={[
                  styles.promoDot,
                  index === activeBanner && styles.promoDotActive,
                ]}
              />
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Popular Section Title */}
      {selectedCategory === 'All' && !searchText && menuItems.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>🔥 Popular Dishes</Text>
          <Text style={styles.sectionCount}>{menuItems.length} items</Text>
        </View>
      )}
      {(selectedCategory !== 'All' || searchText) && menuItems.length > 0 && (
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>
            {searchText ? `🔍 Results for "${searchText}"` : `${CATEGORIES.find(c => c.key === selectedCategory)?.emoji || '🍽️'} ${selectedCategory}`}
          </Text>
          <Text style={styles.sectionCount}>{menuItems.length} items</Text>
        </View>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()} 👋</Text>
            <Text style={styles.headerTitle}>
              {user?.name ? user.name.split(' ')[0] : 'LankaEats'}
            </Text>
            <Text style={styles.headerSub}>📍 Colombo, Sri Lanka</Text>
          </View>
          <TouchableOpacity
            style={styles.cartBtn}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={styles.cartIcon}>🛒</Text>
            {cartCount > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{cartCount}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View style={styles.searchBar}>
          <Text style={styles.searchIcon}>🔍</Text>
          <TextInput
            style={styles.searchInput}
            placeholder="Search Sri Lankan dishes..."
            placeholderTextColor={COLORS.muted}
            value={searchText}
            onChangeText={setSearchText}
          />
          {searchText.length > 0 && (
            <TouchableOpacity onPress={() => setSearchText('')}>
              <Text style={styles.clearText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Category Pills */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoryScroll}
          contentContainerStyle={styles.categoryContent}
        >
          {CATEGORIES.map((cat) => (
            <TouchableOpacity
              key={cat.key}
              style={[
                styles.pill,
                selectedCategory === cat.key && styles.pillActive,
              ]}
              onPress={() => setSelectedCategory(cat.key)}
              activeOpacity={0.7}
            >
              <Text style={styles.pillEmoji}>{cat.emoji}</Text>
              <Text
                style={[
                  styles.pillText,
                  selectedCategory === cat.key && styles.pillTextActive,
                ]}
              >
                {cat.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Content */}
        {loading ? (
          <View style={styles.centered}>
            <View style={styles.loadingCircle}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
            <Text style={styles.loadingText}>Loading delicious meals...</Text>
          </View>
        ) : error ? (
          <View style={styles.centered}>
            <Text style={styles.errorEmoji}>😢</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={() => fetchMenu()}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : menuItems.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.errorEmoji}>🍽️</Text>
            <Text style={styles.errorText}>No items found</Text>
            <Text style={styles.subText}>Try a different category or search</Text>
            {selectedCategory !== 'All' && (
              <TouchableOpacity
                style={styles.resetBtn}
                onPress={() => { setSelectedCategory('All'); setSearchText(''); }}
              >
                <Text style={styles.resetText}>Show All Items</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <FlatList
            data={menuItems}
            renderItem={renderFoodCard}
            keyExtractor={(item) => item._id}
            numColumns={2}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={ListHeader}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                tintColor={COLORS.primary}
                colors={[COLORS.primary]}
              />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight || 40) + 10 : 16,
    paddingBottom: 12,
  },
  greeting: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '500',
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.text,
    letterSpacing: -0.5,
    marginTop: 2,
  },
  headerSub: {
    fontSize: 13,
    color: COLORS.muted,
    marginTop: 2,
  },
  cartBtn: {
    width: 50,
    height: 50,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  cartIcon: { fontSize: 24 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: COLORS.primary,
    borderRadius: 12,
    minWidth: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
    borderWidth: 2,
    borderColor: COLORS.background,
  },
  badgeText: { color: '#FFF', fontSize: 11, fontWeight: '800' },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    marginHorizontal: 20,
    marginBottom: 14,
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 52,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  searchIcon: { fontSize: 18, marginRight: 10 },
  searchInput: { flex: 1, fontSize: 15, color: COLORS.text },
  clearText: { fontSize: 16, color: COLORS.muted, paddingLeft: 8 },
  categoryScroll: { maxHeight: 60, marginBottom: 4 },
  categoryContent: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
    paddingBottom: 6,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    marginRight: 6,
    gap: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  pillActive: {
    backgroundColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOpacity: 0.3,
    elevation: 4,
  },
  pillEmoji: { fontSize: 14 },
  pillText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  pillTextActive: { color: '#FFF' },

  // Promotional Banner
  promoBanner: {
    paddingHorizontal: 10,
    marginBottom: 6,
    marginTop: 8,
  },
  promoCard: {
    flexDirection: 'row',
    borderRadius: 20,
    padding: 20,
    height: 140,
    overflow: 'hidden',
  },
  promoContent: {
    flex: 1,
    justifyContent: 'center',
  },
  promoTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#FFF',
    marginBottom: 6,
  },
  promoSubtitle: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
    marginBottom: 10,
    lineHeight: 18,
  },
  promoCodeBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 20,
  },
  promoCodeText: {
    color: '#FFF',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  promoCircle: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    opacity: 0.9,
  },
  promoEmoji: { fontSize: 40 },
  promoDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 10,
    gap: 6,
  },
  promoDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#D1D5DB',
  },
  promoDotActive: {
    backgroundColor: COLORS.primary,
    width: 22,
  },

  // Section Header
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingTop: 8,
    paddingBottom: 4,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
  },
  sectionCount: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '600',
  },

  listContent: { padding: 10, paddingBottom: 20 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  loadingCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.card,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  errorEmoji: { fontSize: 50, marginBottom: 12 },
  errorText: {
    fontSize: 16,
    color: COLORS.text,
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 6,
  },
  subText: { fontSize: 13, color: COLORS.muted, textAlign: 'center' },
  loadingText: { marginTop: 12, color: COLORS.muted, fontSize: 14 },
  retryBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 4,
  },
  retryText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  resetBtn: {
    marginTop: 14,
    backgroundColor: COLORS.accent,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 12,
  },
  resetText: { color: '#FFF', fontWeight: '700', fontSize: 14 },
});

export default MenuListScreen;
