import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import api from '../../services/api';
import OrderCard from '../../components/OrderCard';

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

const STATUSES = ['Pending', 'Confirmed', 'Preparing', 'Out for Delivery', 'Delivered'];

const AdminOrderScreen = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [filterStatus, setFilterStatus] = useState('All');

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get('/orders');
      setOrders(res.data);
    } catch (err) {
      Alert.alert('Error', 'Failed to load orders');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchOrders(); }, [fetchOrders]);

  const openOrderDetail = (order) => {
    setSelectedOrder(order);
    setModalVisible(true);
  };

  const handleStatusUpdate = async (newStatus, orderOverride = null) => {
    const orderToUpdate = orderOverride || selectedOrder;
    if (!orderToUpdate) return;
    try {
      setUpdatingStatus(true);
      await api.put(`/orders/${orderToUpdate._id}/status`, { status: newStatus });
      if (selectedOrder && selectedOrder._id === orderToUpdate._id) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
      fetchOrders();
      Alert.alert('Updated', `Order status changed to "${newStatus}"`);
    } catch (err) {
      Alert.alert('Error', err?.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdatingStatus(false);
    }
  };
  const handleDeleteOrder = async () => {
    if (!selectedOrder) return;
    Alert.alert(
      'Delete Order',
      'Are you sure you want to delete this order? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              setUpdatingStatus(true);
              await api.delete(`/orders/${selectedOrder._id}`);
              setModalVisible(false);
              fetchOrders();
              Alert.alert('Deleted', 'Order has been removed successfully');
            } catch (err) {
              Alert.alert('Error', err?.response?.data?.message || 'Failed to delete order');
            } finally {
              setUpdatingStatus(false);
            }
          },
        },
      ]
    );
  };

  const STATUS_COLORS = {
    Pending: '#F59E0B',
    Confirmed: '#3B82F6',
    Preparing: '#8B5CF6',
    'Out for Delivery': '#F4A261',
    Delivered: '#10B981',
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        <Text style={styles.title}>All Orders</Text>
        <Text style={styles.subtitle}>{orders.length} total orders</Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterBar}>
          {['All', ...STATUSES].map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.filterChip, filterStatus === s && styles.filterChipActive]}
              onPress={() => setFilterStatus(s)}
            >
              <Text style={[styles.filterText, filterStatus === s && styles.filterTextActive]}>{s}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {loading ? (
          <View style={styles.centered}>
            <ActivityIndicator size="large" color={COLORS.primary} />
          </View>
        ) : (
          <FlatList
            data={orders.filter(o => filterStatus === 'All' || o.status === filterStatus)}
            renderItem={({ item }) => (
              <View style={styles.orderWrapper}>
                <OrderCard order={item} onPress={() => openOrderDetail(item)} />
                {item.status === 'Pending' && (
                  <TouchableOpacity
                    style={styles.quickApproveBtn}
                    onPress={() => handleStatusUpdate('Confirmed', item)}
                  >
                    <Text style={styles.quickApproveText}>✅ Approve</Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            keyExtractor={(i) => i._id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>

      {/* Order Detail / Status Update Modal */}
      <Modal visible={modalVisible} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>
              Order #{selectedOrder?._id?.slice(-6).toUpperCase()}
            </Text>
            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          {selectedOrder && (
            <ScrollView style={styles.modalContent} showsVerticalScrollIndicator={false}>
              {/* Customer Info */}
              <View style={styles.infoCard}>
                <Text style={styles.sectionTitle}>Customer</Text>
                <Text style={styles.infoText}>👤 {selectedOrder.userId?.name || 'N/A'}</Text>
                <Text style={styles.infoText}>📧 {selectedOrder.userId?.email || 'N/A'}</Text>
                <Text style={styles.infoText}>📍 {selectedOrder.deliveryAddress}</Text>
              </View>

              {/* Items */}
              <View style={styles.infoCard}>
                <Text style={styles.sectionTitle}>Items Ordered</Text>
                {selectedOrder.items?.map((item, idx) => (
                  <View key={idx} style={styles.orderItemRow}>
                    <Text style={styles.orderItemName}>{item.name}</Text>
                    <Text style={styles.orderItemQty}>x{item.quantity}</Text>
                    <Text style={styles.orderItemPrice}>LKR {item.price * item.quantity}</Text>
                  </View>
                ))}
                <View style={styles.divider} />
                <View style={styles.orderItemRow}>
                  <Text style={[styles.orderItemName, { fontWeight: '800' }]}>Total</Text>
                  <Text />
                  <Text style={[styles.orderItemPrice, { color: COLORS.primary, fontSize: 16 }]}>
                    LKR {selectedOrder.totalAmount}
                  </Text>
                </View>
              </View>

              {/* Current Status */}
              <View style={styles.infoCard}>
                <Text style={styles.sectionTitle}>Current Status</Text>
                <View style={[styles.currentStatusBadge, { backgroundColor: STATUS_COLORS[selectedOrder.status] + '22' }]}>
                  <Text style={[styles.currentStatusText, { color: STATUS_COLORS[selectedOrder.status] }]}>
                    {selectedOrder.status}
                  </Text>
                </View>
              </View>

              {/* Update Status */}
              <View style={styles.infoCard}>
                <Text style={styles.sectionTitle}>Update Status</Text>
                {updatingStatus ? (
                  <ActivityIndicator color={COLORS.primary} style={{ marginTop: 10 }} />
                ) : (
                  STATUSES.map((status) => (
                    <TouchableOpacity
                      key={status}
                      style={[
                        styles.statusOption,
                        selectedOrder.status === status && styles.statusOptionActive,
                      ]}
                      onPress={() => handleStatusUpdate(status)}
                      disabled={selectedOrder.status === status}
                    >
                      <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[status] }]} />
                      <Text
                        style={[
                          styles.statusOptionText,
                          selectedOrder.status === status && styles.statusOptionTextActive,
                        ]}
                      >
                        {status}
                      </Text>
                      {selectedOrder.status === status && (
                        <Text style={styles.checkmark}>✓</Text>
                      )}
                    </TouchableOpacity>
                  ))
                )}
              </View>

              {/* Danger Zone */}
              <View style={[styles.infoCard, { borderColor: '#FEE2E2', borderWidth: 1 }]}>
                <Text style={[styles.sectionTitle, { color: '#B91C1C' }]}>Danger Zone</Text>
                <TouchableOpacity
                  style={styles.deleteBtn}
                  onPress={handleDeleteOrder}
                  disabled={updatingStatus}
                >
                  <Text style={styles.deleteBtnText}>🗑 Delete Order Forever</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  title: { fontSize: 26, fontWeight: '900', color: COLORS.text, paddingHorizontal: 20, paddingTop: 20 },
  subtitle: { fontSize: 14, color: COLORS.muted, paddingHorizontal: 20, marginTop: 4, marginBottom: 8 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { padding: 16, paddingTop: 4 },
  modalContainer: { flex: 1, backgroundColor: COLORS.background },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.card,
  },
  modalTitle: { fontSize: 20, fontWeight: '800', color: COLORS.text },
  closeBtn: { fontSize: 20, color: COLORS.muted },
  modalContent: { padding: 16 },
  infoCard: {
    backgroundColor: COLORS.card,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: COLORS.muted, marginBottom: 10, textTransform: 'uppercase', letterSpacing: 0.5 },
  infoText: { fontSize: 14, color: COLORS.text, marginBottom: 5, lineHeight: 22 },
  orderItemRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  orderItemName: { flex: 1, fontSize: 14, color: COLORS.text },
  orderItemQty: { fontSize: 14, color: COLORS.muted, marginHorizontal: 12 },
  orderItemPrice: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 8 },
  currentStatusBadge: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20 },
  currentStatusText: { fontSize: 14, fontWeight: '800' },
  statusOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 13,
    borderRadius: 12,
    marginBottom: 8,
    backgroundColor: '#F9FAFB',
    gap: 10,
  },
  statusOptionActive: { backgroundColor: COLORS.primary + '15', borderWidth: 1, borderColor: COLORS.primary + '44' },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  statusOptionText: { flex: 1, fontSize: 14, color: COLORS.text, fontWeight: '600' },
  statusOptionTextActive: { color: COLORS.primary, fontWeight: '800' },
  checkmark: { fontSize: 16, color: COLORS.primary, fontWeight: '800' },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 4,
  },
  deleteBtnText: { color: '#DC2626', fontWeight: '800', fontSize: 14 },
  filterBar: { paddingHorizontal: 16, marginBottom: 12 },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    marginRight: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  filterTextActive: { color: '#FFF' },
  orderWrapper: { marginBottom: 10 },
  quickApproveBtn: {
    position: 'absolute',
    right: 32,
    bottom: 32,
    backgroundColor: '#10B981',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  quickApproveText: { color: '#FFF', fontWeight: '800', fontSize: 13 },
});

export default AdminOrderScreen;
