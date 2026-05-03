import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import api from '../../services/api';
import { useCart } from '../../context/CartContext.js';
import { useAuth } from '../../context/AuthContext.js';
import StarRating from '../../components/StarRating';
import ReviewCard from '../../components/ReviewCard';

const COLORS = {
  primary: '#E63946',
  secondary: '#F4A261',
  accent: '#2A9D8F',
  background: '#FFF8F0',
  text: '#1A1A2E',
  muted: '#6B7280',
  card: '#FFFFFF',
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400';

const CATEGORY_COLORS = {
  Rice: '#F59E0B',
  Curry: '#EF4444',
  Kottu: '#8B5CF6',
  Hoppers: '#EC4899',
  Seafood: '#3B82F6',
  Dessert: '#F4A261',
  Drinks: '#2A9D8F',
};

const MenuDetailScreen = ({ route, navigation }) => {
  const { itemId } = route.params;
  const { addToCart } = useCart();
  const { isLoggedIn } = useAuth();

  const [item, setItem] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [itemRes, reviewRes] = await Promise.all([
          api.get(`/menu/${itemId}`),
          api.get(`/reviews/${itemId}`),
        ]);
        setItem(itemRes.data);
        setReviews(reviewRes.data.reviews);
        setAvgRating(reviewRes.data.avgRating);
        setTotalReviews(reviewRes.data.totalReviews);
      } catch (err) {
        setError(err?.response?.data?.message || 'Failed to load item details.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [itemId]);

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      Alert.alert('Login Required', 'Please login to add items to your cart.');
      return;
    }
    try {
      setAdding(true);
      await addToCart(item._id, quantity);
      Alert.alert('Added to Cart! 🎉', `${quantity}x ${item.name} added to your cart.`);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error || !item) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorEmoji}>😢</Text>
        <Text style={styles.errorText}>{error || 'Item not found'}</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Go Back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const catColor = CATEGORY_COLORS[item.category] || COLORS.accent;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Image */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: item.image || DEFAULT_IMAGE }}
            style={styles.image}
            resizeMode="cover"
          />
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          {!item.isAvailable && (
            <View style={styles.unavailableOverlay}>
              <Text style={styles.unavailableText}>Currently Unavailable</Text>
            </View>
          )}
        </View>

        {/* Details Card */}
        <View style={styles.detailsCard}>
          {/* Category Badge */}
          <View style={[styles.categoryBadge, { backgroundColor: catColor + '22' }]}>
            <Text style={[styles.categoryText, { color: catColor }]}>{item.category}</Text>
          </View>

          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.restaurant}>🏪 {item.restaurant}</Text>

          {/* Rating Row */}
          <View style={styles.ratingRow}>
            <StarRating rating={avgRating} size={16} />
            <Text style={styles.ratingCount}>({totalReviews} reviews)</Text>
          </View>

          {/* Info Pills */}
          <View style={styles.infoPills}>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillIcon}>⏱️</Text>
              <Text style={styles.infoPillText}>{item.preparationTime} mins</Text>
            </View>
            <View style={styles.infoPill}>
              <Text style={styles.infoPillIcon}>💳</Text>
              <Text style={styles.infoPillText}>Cash on Delivery</Text>
            </View>
          </View>

          {/* Description */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Description</Text>
            <Text style={styles.description}>{item.description}</Text>
          </View>

          {/* Quantity + Price + Add to Cart */}
          {item.isAvailable && (
            <View style={styles.orderSection}>
              <View style={styles.qtyRow}>
                <Text style={styles.qtyLabel}>Quantity</Text>
                <View style={styles.qtyControls}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Text style={styles.qtyBtnText}>−</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyValue}>{quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => setQuantity(quantity + 1)}
                  >
                    <Text style={styles.qtyBtnText}>+</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.priceAddRow}>
                <View>
                  <Text style={styles.totalLabel}>Total</Text>
                  <Text style={styles.totalPrice}>
                    LKR {(item.price * quantity).toFixed(0)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={[styles.addBtn, adding && styles.disabledBtn]}
                  onPress={handleAddToCart}
                  disabled={adding}
                >
                  {adding ? (
                    <ActivityIndicator color="#FFF" size="small" />
                  ) : (
                    <Text style={styles.addBtnText}>Add to Cart 🛒</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Reviews Section */}
          <View style={styles.section}>
            <View style={styles.reviewsHeader}>
              <Text style={styles.sectionTitle}>Reviews</Text>
              <TouchableOpacity
                onPress={() =>
                  navigation.navigate('AddReview', { menuItemId: item._id, itemName: item.name })
                }
              >
                <Text style={styles.addReviewLink}>+ Add Review</Text>
              </TouchableOpacity>
            </View>

            {reviews.length === 0 ? (
              <Text style={styles.noReviews}>Be the first to review this dish! 🌟</Text>
            ) : (
              reviews.slice(0, 5).map((review) => (
                <ReviewCard key={review._id} review={review} />
              ))
            )}

            {reviews.length > 5 && (
              <TouchableOpacity
                style={styles.allReviewsBtn}
                onPress={() =>
                  navigation.navigate('Reviews', { menuItemId: item._id, itemName: item.name })
                }
              >
                <Text style={styles.allReviewsText}>View all {reviews.length} reviews →</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.background,
    padding: 30,
  },
  imageContainer: { position: 'relative' },
  image: { width: '100%', height: 280, backgroundColor: '#f0e8df' },
  backButton: {
    position: 'absolute',
    top: 16,
    left: 16,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { fontSize: 20, color: COLORS.text, fontWeight: '700' },
  unavailableOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.6)',
    padding: 10,
    alignItems: 'center',
  },
  unavailableText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  detailsCard: {
    backgroundColor: COLORS.card,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    marginTop: -24,
    padding: 24,
    paddingBottom: 40,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  categoryText: { fontSize: 12, fontWeight: '700' },
  name: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.text,
    lineHeight: 32,
    marginBottom: 6,
  },
  restaurant: { fontSize: 14, color: COLORS.muted, marginBottom: 10 },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  ratingCount: { fontSize: 13, color: COLORS.muted },
  infoPills: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#F9FAFB',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  infoPillIcon: { fontSize: 14 },
  infoPillText: { fontSize: 13, color: COLORS.text, fontWeight: '600' },
  section: { marginBottom: 22 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.text,
    marginBottom: 10,
  },
  description: {
    fontSize: 15,
    color: COLORS.muted,
    lineHeight: 23,
  },
  orderSection: {
    backgroundColor: '#FFF8F0',
    borderRadius: 16,
    padding: 16,
    marginBottom: 22,
  },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  qtyLabel: { fontSize: 15, fontWeight: '700', color: COLORS.text },
  qtyControls: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: { fontSize: 22, color: '#FFF', fontWeight: '700', lineHeight: 28 },
  qtyValue: { fontSize: 20, fontWeight: '800', color: COLORS.text, minWidth: 24, textAlign: 'center' },
  priceAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalLabel: { fontSize: 12, color: COLORS.muted, fontWeight: '600' },
  totalPrice: { fontSize: 24, fontWeight: '900', color: COLORS.primary },
  addBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  disabledBtn: { opacity: 0.65 },
  addBtnText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  reviewsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  addReviewLink: { color: COLORS.accent, fontWeight: '700', fontSize: 14 },
  noReviews: { fontSize: 14, color: COLORS.muted, textAlign: 'center', padding: 20 },
  allReviewsBtn: {
    marginTop: 10,
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
  },
  allReviewsText: { color: COLORS.primary, fontWeight: '700', fontSize: 14 },
  errorEmoji: { fontSize: 50, marginBottom: 12 },
  errorText: { fontSize: 16, color: COLORS.text, fontWeight: '600', marginBottom: 16 },
  backBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});

export default MenuDetailScreen;
