import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import api from '../../services/api';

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

const STATUS_COLORS = {
  Pending: '#F59E0B',
  Confirmed: '#3B82F6',
  Preparing: '#8B5CF6',
  'Out for Delivery': '#F4A261',
  Delivered: '#10B981',
};

const STATUS_EMOJI = {
  Pending: '🕐',
  Confirmed: '✅',
  Preparing: '👨‍🍳',
  'Out for Delivery': '🛵',
  Delivered: '🎉',
};

const OrderDetailScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchOrder = useCallback(async (showLoading = true) => {
    try {
      if (showLoading) setLoading(true);
      setError('');
      const res = await api.get(`/orders/${orderId}`);
      setOrder(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load order details.');
    } finally {
      if (showLoading) setLoading(false);
    }
  }, [orderId]);

  useFocusEffect(
    useCallback(() => {
      fetchOrder();
      const interval = setInterval(() => fetchOrder(false), 15000); // Poll every 15s
      return () => clearInterval(interval);
    }, [fetchOrder])
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading order details...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !order) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <Text style={styles.errorEmoji}>📦</Text>
          <Text style={styles.errorText}>{error || 'Order not found'}</Text>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  const statusColor = STATUS_COLORS[order.status] || COLORS.muted;
  const date = new Date(order.createdAt).toLocaleString('en-LK', {
    year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

  const DELIVERY_FEE = 150;
  const subtotal = order.totalAmount - DELIVERY_FEE;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Order Details</Text>
        </View>

        {/* Order ID & Status */}
        <View style={styles.orderIdCard}>
          <View>
            <Text style={styles.orderIdLabel}>Order ID</Text>
            <Text style={styles.orderId}>#{order._id?.slice(-8).toUpperCase()}</Text>
            <Text style={styles.orderDate}>{date}</Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor + '22' }]}>
            <Text style={styles.statusEmoji}>{STATUS_EMOJI[order.status]}</Text>
            <Text style={[styles.statusText, { color: statusColor }]}>
              {order.status}
            </Text>
          </View>
        </View>

        {/* Items */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>🛍️ Items Ordered</Text>
          {order.items?.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <View style={styles.itemLeft}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemUnit}>LKR {item.price} × {item.quantity}</Text>
              </View>
              <Text style={styles.itemTotal}>
                LKR {(item.price * item.quantity).toFixed(0)}
              </Text>
            </View>
          ))}

          <View style={styles.divider} />

          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Subtotal</Text>
            <Text style={styles.summaryValue}>LKR {subtotal > 0 ? subtotal.toFixed(0) : order.totalAmount}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Delivery Fee</Text>
            <Text style={styles.summaryValue}>LKR {DELIVERY_FEE}</Text>
          </View>

          <View style={[styles.divider, { marginBottom: 10 }]} />

          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Total Paid</Text>
            <Text style={styles.totalValue}>LKR {order.totalAmount?.toFixed(0)}</Text>
          </View>
        </View>

        {/* Delivery Info */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>📍 Delivery Information</Text>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Address</Text>
            <Text style={styles.infoValue}>{order.deliveryAddress}</Text>
          </View>
          <View style={styles.infoRow}>
            <Text style={styles.infoLabel}>Payment</Text>
            <Text style={styles.infoValue}>{order.paymentMethod} 💵</Text>
          </View>
        </View>

        {/* Track Delivery Button */}
        {(order.status === 'Out for Delivery' || order.status === 'Delivered') && (
          <TouchableOpacity
            style={styles.trackBtn}
            onPress={() =>
              navigation.navigate('DeliveryStatus', { orderId: order._id })
            }
          >
            <Text style={styles.trackBtnText}>🛵 Track Delivery</Text>
          </TouchableOpacity>
        )}

        {/* Need Help */}
        <View style={styles.helpCard}>
          <Text style={styles.helpTitle}>Need help with this order?</Text>
          <Text style={styles.helpText}>
            If you have any issues, please contact us at{' '}
            <Text style={styles.helpLink}>support@lankaeats.lk</Text>
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
  loadingText: { marginTop: 12, color: COLORS.muted, fontSize: 14 },
  errorEmoji: { fontSize: 48, marginBottom: 12 },
  errorText: { fontSize: 16, color: COLORS.text, fontWeight: '600', marginBottom: 16, textAlign: 'center' },
  backBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backBtnText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  backArrow: { fontSize: 24, color: COLORS.text, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  orderIdCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  orderIdLabel: { fontSize: 12, color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  orderId: { fontSize: 20, fontWeight: '900', color: COLORS.text, marginVertical: 3 },
  orderDate: { fontSize: 12, color: COLORS.muted },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    alignItems: 'center',
    gap: 4,
  },
  statusEmoji: { fontSize: 20 },
  statusText: { fontSize: 13, fontWeight: '800' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  itemLeft: { flex: 1, marginRight: 12 },
  itemName: { fontSize: 14, fontWeight: '700', color: COLORS.text, lineHeight: 20 },
  itemUnit: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  itemTotal: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: { fontSize: 14, color: COLORS.muted },
  summaryValue: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  totalLabel: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  totalValue: { fontSize: 20, fontWeight: '900', color: COLORS.primary },
  infoRow: {
    flexDirection: 'row',
    marginBottom: 10,
    gap: 12,
  },
  infoLabel: { fontSize: 13, color: COLORS.muted, width: 70, fontWeight: '600' },
  infoValue: { flex: 1, fontSize: 14, color: COLORS.text, lineHeight: 22 },
  trackBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: 14,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  trackBtnText: { color: '#FFF', fontSize: 16, fontWeight: '800' },
  helpCard: {
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: COLORS.accent,
  },
  helpTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  helpText: { fontSize: 13, color: COLORS.muted, lineHeight: 20 },
  helpLink: { color: COLORS.accent, fontWeight: '700' },
});

export default OrderDetailScreen;
