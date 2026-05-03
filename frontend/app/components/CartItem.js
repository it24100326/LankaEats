import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { useCart } from '../context/CartContext.js';

const COLORS = {
  primary: '#E63946',
  text: '#1A1A2E',
  muted: '#6B7280',
  card: '#FFFFFF',
};

const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400';

const CartItem = ({ item }) => {
  const { updateCartItem, removeFromCart } = useCart();

  const menuItem = item.menuItemId;
  const name = menuItem?.name || 'Unknown Item';
  const image = menuItem?.image || DEFAULT_IMAGE;

  const handleDecrease = async () => {
    if (item.quantity <= 1) {
      await removeFromCart(item._id);
    } else {
      await updateCartItem(item._id, item.quantity - 1);
    }
  };

  const handleIncrease = async () => {
    await updateCartItem(item._id, item.quantity + 1);
  };

  const handleRemove = async () => {
    await removeFromCart(item._id);
  };

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: image }}
        style={styles.image}
        resizeMode="cover"
        defaultSource={{ uri: DEFAULT_IMAGE }}
      />
      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={2}>{name}</Text>
        <Text style={styles.price}>LKR {(item.price * item.quantity).toFixed(0)}</Text>
        <Text style={styles.unitPrice}>LKR {item.price?.toFixed(0)} each</Text>
      </View>
      <View style={styles.controls}>
        <TouchableOpacity style={styles.qtyBtn} onPress={handleDecrease}>
          <Text style={styles.qtyBtnText}>−</Text>
        </TouchableOpacity>
        <Text style={styles.qty}>{item.quantity}</Text>
        <TouchableOpacity style={styles.qtyBtn} onPress={handleIncrease}>
          <Text style={styles.qtyBtnText}>+</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.removeBtn} onPress={handleRemove}>
          <Text style={styles.removeBtnText}>🗑</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 12,
    marginVertical: 5,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 10,
    backgroundColor: '#f0e8df',
  },
  info: {
    flex: 1,
    paddingHorizontal: 12,
    gap: 3,
  },
  name: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  price: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.primary,
  },
  unitPrice: {
    fontSize: 11,
    color: COLORS.muted,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.text,
    lineHeight: 22,
  },
  qty: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
    minWidth: 20,
    textAlign: 'center',
  },
  removeBtn: {
    marginLeft: 4,
  },
  removeBtnText: {
    fontSize: 16,
  },
});

export default CartItem;
