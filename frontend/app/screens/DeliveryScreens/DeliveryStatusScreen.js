import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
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
};

const DELIVERY_STEPS = ['Assigned', 'Picked Up', 'On the Way', 'Delivered'];

const STATUS_EMOJI = {
  Assigned: '📋',
  'Picked Up': '🍛',
  'On the Way': '🛵',
  Delivered: '🎉',
};

const DeliveryStatusScreen = ({ route, navigation }) => {
  const { orderId } = route.params;
  const [delivery, setDelivery] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchDelivery = async () => {
      try {
        const res = await api.get(`/delivery/${orderId}`);
        setDelivery(res.data);
      } catch (err) {
        setError(err?.response?.data?.message || 'No delivery tracking found for this order.');
      } finally {
        setLoading(false);
      }
    };
    fetchDelivery();
    const interval = setInterval(fetchDelivery, 30000); // Poll every 30s
    return () => clearInterval(interval);
  }, [orderId]);

  const currentStep = delivery ? DELIVERY_STEPS.indexOf(delivery.status) : -1;

  if (loading) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingText}>Tracking your order...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backArrow}>←</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Delivery Tracking</Text>
        </View>

        {error ? (
          <View style={styles.errorCard}>
            <Text style={styles.errorEmoji}>📦</Text>
            <Text style={styles.errorTitle}>No Tracking Found</Text>
            <Text style={styles.errorText}>{error}</Text>
            <Text style={styles.errorNote}>
              Delivery tracking will be assigned after your order is confirmed.
            </Text>
          </View>
        ) : delivery ? (
          <>
            {/* Status Banner */}
            <View style={[styles.statusBanner, delivery.status === 'Delivered' && styles.deliveredBanner]}>
              <Text style={styles.statusEmoji}>{STATUS_EMOJI[delivery.status] || '🛵'}</Text>
              <Text style={styles.statusLabel}>
                {delivery.status === 'Delivered' ? 'Order Delivered! 🎉' : `Status: ${delivery.status}`}
              </Text>
            </View>

            {/* Progress Bar */}
            <View style={styles.progressCard}>
              <Text style={styles.progressTitle}>Delivery Progress</Text>
              {DELIVERY_STEPS.map((step, idx) => {
                const isCompleted = idx <= currentStep;
                const isActive = idx === currentStep;
                return (
                  <View key={step} style={styles.stepRow}>
                    <View style={styles.stepIndicator}>
                      <View style={[
                        styles.stepDot,
                        isCompleted && styles.stepDotActive,
                        isActive && styles.stepDotCurrent,
                      ]}>
                        {isCompleted && <Text style={styles.stepCheck}>✓</Text>}
                      </View>
                      {idx < DELIVERY_STEPS.length - 1 && (
                        <View style={[styles.stepLine, idx < currentStep && styles.stepLineActive]} />
                      )}
                    </View>
                    <Text style={[styles.stepLabel, isActive && styles.stepLabelActive]}>
                      {STATUS_EMOJI[step]} {step}
                    </Text>
                  </View>
                );
              })}
            </View>

            {/* Driver Info */}
            <View style={styles.driverCard}>
              <Text style={styles.driverTitle}>🏍 Your Driver</Text>
              <View style={styles.driverRow}>
                <View style={styles.driverAvatar}>
                  <Text style={styles.driverAvatarText}>
                    {delivery.driverName?.charAt(0).toUpperCase()}
                  </Text>
                </View>
                <View style={styles.driverInfo}>
                  <Text style={styles.driverName}>{delivery.driverName}</Text>
                  <Text style={styles.driverPhone}>📞 {delivery.driverPhone}</Text>
                </View>
              </View>

              {delivery.estimatedTime && (
                <View style={styles.etaRow}>
                  <Text style={styles.etaLabel}>⏱ Estimated Time</Text>
                  <Text style={styles.etaValue}>{delivery.estimatedTime} mins</Text>
                </View>
              )}

              {delivery.currentLocation ? (
                <View style={styles.locationRow}>
                  <Text style={styles.etaLabel}>📍 Current Location</Text>
                  <Text style={styles.etaValue}>{delivery.currentLocation}</Text>
                </View>
              ) : null}
            </View>
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, color: COLORS.muted, fontSize: 14 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 20,
  },
  backArrow: { fontSize: 24, color: COLORS.text, fontWeight: '700' },
  title: { fontSize: 22, fontWeight: '900', color: COLORS.text },
  statusBanner: {
    backgroundColor: COLORS.secondary + '22',
    borderRadius: 16,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginBottom: 16,
  },
  deliveredBanner: { backgroundColor: '#D1FAE5' },
  statusEmoji: { fontSize: 40 },
  statusLabel: { fontSize: 18, fontWeight: '800', color: COLORS.text, flex: 1 },
  progressCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  progressTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 16 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 2 },
  stepIndicator: { width: 30, alignItems: 'center' },
  stepDot: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#E5E7EB',
  },
  stepDotActive: { backgroundColor: COLORS.accent, borderColor: COLORS.accent },
  stepDotCurrent: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  stepCheck: { color: '#FFF', fontSize: 13, fontWeight: '800' },
  stepLine: { width: 2, height: 30, backgroundColor: '#E5E7EB', marginVertical: 2 },
  stepLineActive: { backgroundColor: COLORS.accent },
  stepLabel: { fontSize: 15, color: COLORS.muted, paddingLeft: 12, paddingTop: 4 },
  stepLabelActive: { color: COLORS.primary, fontWeight: '800' },
  driverCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  driverTitle: { fontSize: 16, fontWeight: '800', color: COLORS.text, marginBottom: 14 },
  driverRow: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 14 },
  driverAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  driverAvatarText: { color: '#FFF', fontSize: 22, fontWeight: '800' },
  driverInfo: { gap: 4 },
  driverName: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  driverPhone: { fontSize: 14, color: COLORS.muted },
  etaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  locationRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  etaLabel: { fontSize: 14, color: COLORS.muted },
  etaValue: { fontSize: 14, fontWeight: '700', color: COLORS.text, flex: 1, textAlign: 'right', marginLeft: 12 },
  errorCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 30,
    alignItems: 'center',
  },
  errorEmoji: { fontSize: 48, marginBottom: 12 },
  errorTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text, marginBottom: 8 },
  errorText: { fontSize: 14, color: COLORS.muted, textAlign: 'center', marginBottom: 8 },
  errorNote: { fontSize: 13, color: COLORS.muted, textAlign: 'center', fontStyle: 'italic' },
});

export default DeliveryStatusScreen;
