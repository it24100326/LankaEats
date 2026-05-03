import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  SafeAreaView,
} from 'react-native';
import api from '../../services/api';
import { useCart } from '../../context/CartContext.js';

const COLORS = {
  primary: '#E63946',
  secondary: '#F4A261',
  accent: '#2A9D8F',
  background: '#FFF8F0',
  text: '#1A1A2E',
  muted: '#6B7280',
  card: '#FFFFFF',
  border: '#E5E7EB',
};

const CheckoutScreen = ({ navigation }) => {
  const { cartItems, cartTotal, grandTotal, deliveryFee, clearCart } = useCart();
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');

  const handlePlaceOrder = async () => {
    if (!deliveryAddress.trim()) {
      setError('Please enter your delivery address');
      return;
    }

    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty. Please add items first.');
      return;
    }

    try {
      setError('');
      setPlacing(true);

      const items = cartItems.map((ci) => ({
        menuItemId: ci.menuItemId?._id || ci.menuItemId,
        name: ci.menuItemId?.name || 'Unknown',
        price: ci.price,
        quantity: ci.quantity,
      }));

      const response = await api.post('/orders', {
        items,
        deliveryAddress: deliveryAddress.trim(),
        paymentMethod: 'COD',
      });

      await clearCart();

      Alert.alert(
        '🎉 Order Placed!',
        `Your order #${response.data._id?.slice(-6).toUpperCase()} has been placed successfully. We'll confirm it shortly!`,
        [
          {
            text: 'Track Order',
            onPress: () => navigation.navigate('OrdersTab'),
          },
        ]
      );
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to place order. Please try again.';
      Alert.alert('Order Failed', msg);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Checkout</Text>

        {/* Delivery Address */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📍 Delivery Address</Text>
          <TextInput
            style={[styles.addressInput, error && styles.inputError]}
            placeholder="Enter your full delivery address..."
            placeholderTextColor={COLORS.muted}
            value={deliveryAddress}
            onChangeText={(t) => { setDeliveryAddress(t); setError(''); }}
            multiline
            numberOfLines={3}
          />
          {error ? <Text style={styles.errorText}>{error}</Text> : null}
        </View>

        {/* Payment Method */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>💳 Payment Method</Text>
          <View style={styles.paymentOption}>
            <View style={styles.radioActive} />
            <Text style={styles.paymentText}>Cash on Delivery (COD)</Text>
            <Text style={styles.paymentEmoji}>💵</Text>
          </View>
          <Text style={styles.paymentNote}>
            Pay in cash when your order arrives at your door.
          </Text>
        </View>

        {/* Order Summary */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🧾 Order Summary</Text>
          <View style={styles.summaryCard}>
            {cartItems.map((ci, idx) => {
              const name = ci.menuItemId?.name || 'Item';
              return (
                <View key={ci._id || idx} style={styles.summaryItem}>
                  <Text style={styles.summaryItemName} numberOfLines={1}>
                    {name} x{ci.quantity}
                  </Text>
                  <Text style={styles.summaryItemPrice}>
                    LKR {(ci.price * ci.quantity).toFixed(0)}
                  </Text>
                </View>
              );
            })}
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Subtotal</Text>
              <Text style={styles.summaryValue}>LKR {cartTotal.toFixed(0)}</Text>
            </View>
            <View style={styles.summaryItem}>
              <Text style={styles.summaryLabel}>Delivery Fee</Text>
              <Text style={styles.summaryValue}>LKR {deliveryFee}</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.summaryItem}>
              <Text style={styles.totalLabel}>Grand Total</Text>
              <Text style={styles.totalValue}>LKR {grandTotal.toFixed(0)}</Text>
            </View>
          </View>
        </View>

        {/* Place Order Button */}
        <TouchableOpacity
          style={[styles.placeOrderBtn, placing && styles.disabledBtn]}
          onPress={handlePlaceOrder}
          disabled={placing}
          activeOpacity={0.85}
        >
          {placing ? (
            <ActivityIndicator color="#FFF" />
          ) : (
            <>
              <Text style={styles.placeOrderText}>Place Order</Text>
              <Text style={styles.placeOrderAmount}>LKR {grandTotal.toFixed(0)}</Text>
            </>
          )}
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          By placing this order, you agree to our terms of service. Your order will be confirmed via phone.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.text, marginBottom: 24 },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 12 },
  addressInput: {
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: COLORS.card,
    height: 90,
    textAlignVertical: 'top',
  },
  inputError: { borderColor: COLORS.primary },
  errorText: { color: COLORS.primary, fontSize: 12, marginTop: 5, fontWeight: '500' },
  paymentOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: COLORS.card,
    borderRadius: 12,
    padding: 16,
    borderWidth: 2,
    borderColor: COLORS.primary,
  },
  radioActive: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.primary,
    borderWidth: 3,
    borderColor: '#FFF',
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  paymentText: { flex: 1, fontSize: 15, fontWeight: '700', color: COLORS.text },
  paymentEmoji: { fontSize: 20 },
  paymentNote: { fontSize: 12, color: COLORS.muted, marginTop: 8, marginLeft: 4 },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  summaryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  summaryItemName: { flex: 1, fontSize: 14, color: COLORS.text, marginRight: 12 },
  summaryItemPrice: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  divider: { height: 1, backgroundColor: '#F3F4F6', marginVertical: 8 },
  summaryLabel: { fontSize: 14, color: COLORS.muted },
  summaryValue: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  totalLabel: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  totalValue: { fontSize: 20, fontWeight: '900', color: COLORS.primary },
  placeOrderBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
    marginBottom: 16,
  },
  disabledBtn: { opacity: 0.65 },
  placeOrderText: { color: '#FFF', fontSize: 18, fontWeight: '800' },
  placeOrderAmount: { color: 'rgba(255,255,255,0.85)', fontSize: 15, fontWeight: '700' },
  disclaimer: { fontSize: 12, color: COLORS.muted, textAlign: 'center', lineHeight: 18 },
});

export default CheckoutScreen;
