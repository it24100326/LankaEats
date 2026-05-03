import React, { useState, useEffect, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
} from 'react-native';
import api from '../../services/api';
import OrderCard from '../../components/OrderCard';

const COLORS = {
  primary: '#E63946',
  background: '#FFF8F0',
  text: '#1A1A2E',
  muted: '#6B7280',
  card: '#FFFFFF',
};

const ORDER_DETAIL_LABELS = {
  Pending: { emoji: '🕐', note: 'Waiting for confirmation' },
  Confirmed: { emoji: '✅', note: 'Your order has been confirmed' },
  Preparing: { emoji: '👨‍🍳', note: 'Chef is preparing your meal' },
  'Out for Delivery': { emoji: '🛵', note: 'On the way to you!' },
  Delivered: { emoji: '🎉', note: 'Enjoy your meal!' },
};

const OrderHistoryScreen = ({ navigation }) => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    try {
      setError('');
      const res = await api.get('/orders/my');
      setOrders(res.data);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load orders.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [fetchOrders])
  );

  const onRefresh = () => { setRefreshing(true); fetchOrders(); };

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Loading your orders...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>My Orders</Text>

        {error ? (
          <View style={styles.centered}>
            <Text style={styles.errorEmoji}>📦</Text>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryBtn} onPress={fetchOrders}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : orders.length === 0 ? (
          <View style={styles.centered}>
            <Text style={styles.errorEmoji}>🛍️</Text>
            <Text style={styles.errorText}>No orders yet</Text>
            <Text style={styles.subText}>Place your first Sri Lankan feast!</Text>
          </View>
        ) : (
          <FlatList
            data={orders}
            renderItem={({ item }) => (
              <OrderCard
                order={item}
                onPress={() => navigation.navigate('OrderDetail', { orderId: item._id })}
              />
            )}
            keyExtractor={(i) => i._id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.text,
    padding: 20,
    paddingBottom: 12,
  },
  list: { padding: 16, paddingTop: 4 },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
  },
  errorEmoji: { fontSize: 56, marginBottom: 14 },
  errorText: { fontSize: 17, color: COLORS.text, fontWeight: '700', marginBottom: 8, textAlign: 'center' },
  subText: { fontSize: 14, color: COLORS.muted, textAlign: 'center' },
  loadingText: { marginTop: 12, color: COLORS.muted, fontSize: 14 },
  retryBtn: {
    marginTop: 16,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryText: { color: '#FFF', fontWeight: '700', fontSize: 15 },
});

export default OrderHistoryScreen;
