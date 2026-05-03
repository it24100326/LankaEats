import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import { useCart } from '../context/CartContext.js';
import { useAuth } from '../context/AuthContext.js';
import StarRating from './StarRating';

const COLORS = {
  primary: '#E63946',
  primaryLight: '#FF6B7A',
  secondary: '#F4A261',
  accent: '#2A9D8F',
  background: '#FFF8F0',
  card: '#FFFFFF',
  text: '#1A1A2E',
  muted: '#6B7280',
  gold: '#F59E0B',
};

const CATEGORY_COLORS = {
  Rice: { bg: '#FEF3C7', text: '#D97706', emoji: '🍚' },
  Curry: { bg: '#FEE2E2', text: '#DC2626', emoji: '🍛' },
  Kottu: { bg: '#EDE9FE', text: '#7C3AED', emoji: '🥘' },
  Hoppers: { bg: '#FCE7F3', text: '#DB2777', emoji: '🫓' },
  Seafood: { bg: '#DBEAFE', text: '#2563EB', emoji: '🦐' },
  Dessert: { bg: '#FEF0E7', text: '#EA580C', emoji: '🍮' },
  Drinks: { bg: '#D1FAE5', text: '#059669', emoji: '🥥' },
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400';

const FoodCard = ({ item, onPress }) => {
  const { addToCart, cartItems } = useCart();
  const { isLoggedIn } = useAuth();
  const [adding, setAdding] = useState(false);

  const cartItem = cartItems.find(
    (ci) => ci.menuItemId?._id === item._id || ci.menuItemId === item._id
  );

  const catStyle = CATEGORY_COLORS[item.category] || { bg: '#F3F4F6', text: '#6B7280', emoji: '🍽️' };

  const handleAddToCart = async () => {
    if (!isLoggedIn) {
      Alert.alert('Login Required', 'Please login to add items to your cart.');
      return;
    }
    try {
      setAdding(true);
      await addToCart(item._id, 1);
    } catch (error) {
      Alert.alert('Error', error?.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.9}>
      {/* Image */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: item.image || DEFAULT_IMAGE }}
          style={styles.image}
          resizeMode="cover"
        />
        {/* Category Badge */}
        <View style={[styles.categoryBadge, { backgroundColor: catStyle.bg }]}>
          <Text style={styles.categoryEmoji}>{catStyle.emoji}</Text>
          <Text style={[styles.categoryText, { color: catStyle.text }]}>{item.category}</Text>
        </View>
        {/* Unavailable overlay */}
        {!item.isAvailable && (
          <View style={styles.unavailableOverlay}>
            <Text style={styles.unavailableText}>Sold Out</Text>
          </View>
        )}
        {/* Prep time badge */}
        <View style={styles.prepTimeBadge}>
          <Text style={styles.prepTimeText}>⏱ {item.preparationTime}m</Text>
        </View>
      </View>

      {/* Body */}
      <View style={styles.body}>
        <Text style={styles.name} numberOfLines={2}>{item.name}</Text>
        <Text style={styles.restaurant} numberOfLines={1}>🏪 {item.restaurant}</Text>

        {/* Rating */}
        <View style={styles.ratingRow}>
          <StarRating rating={item.avgRating || 0} size={12} />
          <Text style={styles.ratingText}>
            {item.avgRating ? item.avgRating.toFixed(1) : 'New'}
          </Text>
        </View>

        {/* Price + Add Button */}
        <View style={styles.footer}>
          <View>
            <Text style={styles.priceLabel}>Price</Text>
            <Text style={styles.price}>LKR {item.price?.toFixed(0)}</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.addBtn,
              (!item.isAvailable || adding) && styles.disabledBtn,
              cartItem && styles.addedBtn,
            ]}
            onPress={handleAddToCart}
            disabled={!item.isAvailable || adding}
            activeOpacity={0.8}
          >
            <Text style={[styles.addBtnText, cartItem && styles.addedBtnText]}>
              {adding ? '...' : cartItem ? `${cartItem.quantity}` : '+'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    overflow: 'hidden',
    flex: 1,
    margin: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
  },
  imageContainer: {
    position: 'relative',
  },
  image: {
    width: '100%',
    height: 140,
    backgroundColor: '#f0e8df',
  },
  categoryBadge: {
    position: 'absolute',
    top: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 20,
    gap: 3,
  },
  categoryEmoji: { fontSize: 10 },
  categoryText: { fontSize: 10, fontWeight: '700' },
  prepTimeBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  prepTimeText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },
  unavailableOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unavailableText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '800',
    backgroundColor: 'rgba(230,57,70,0.85)',
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 8,
  },
  body: {
    padding: 10,
    gap: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.text,
    lineHeight: 19,
  },
  restaurant: {
    fontSize: 11,
    color: COLORS.muted,
    marginTop: 1,
  },
  ratingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 3,
  },
  ratingText: {
    fontSize: 11,
    color: COLORS.gold,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 6,
  },
  priceLabel: {
    fontSize: 10,
    color: COLORS.muted,
    fontWeight: '500',
  },
  price: {
    fontSize: 16,
    fontWeight: '900',
    color: COLORS.primary,
    letterSpacing: -0.3,
  },
  addBtn: {
    backgroundColor: COLORS.primary,
    width: 34,
    height: 34,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  addedBtn: {
    backgroundColor: COLORS.accent,
  },
  disabledBtn: {
    backgroundColor: '#D1D5DB',
    shadowOpacity: 0,
    elevation: 0,
  },
  addBtnText: {
    color: '#FFF',
    fontSize: 20,
    fontWeight: '700',
    lineHeight: 24,
  },
  addedBtnText: {
    fontSize: 14,
    fontWeight: '800',
  },
});

export default FoodCard;
