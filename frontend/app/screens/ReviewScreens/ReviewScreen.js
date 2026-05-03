import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import api from '../../services/api';
import ReviewCard from '../../components/ReviewCard';
import StarRating from '../../components/StarRating';
import { useAuth } from '../../context/AuthContext.js';

const COLORS = {
  primary: '#E63946',
  accent: '#2A9D8F',
  background: '#FFF8F0',
  text: '#1A1A2E',
  muted: '#6B7280',
  card: '#FFFFFF',
};

const ReviewScreen = ({ route, navigation }) => {
  const { menuItemId, itemName } = route.params || {};
  const { user } = useAuth();

  const [reviews, setReviews] = useState([]);
  const [avgRating, setAvgRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchReviews = useCallback(async () => {
    if (!menuItemId) { setLoading(false); return; }
    try {
      const res = await api.get(`/reviews/${menuItemId}`);
      setReviews(res.data.reviews);
      setAvgRating(res.data.avgRating);
      setTotalReviews(res.data.totalReviews);
    } catch (err) {
      Alert.alert('Error', 'Failed to load reviews');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [menuItemId]);

  useEffect(() => { fetchReviews(); }, [fetchReviews]);

  const handleDelete = (reviewId) => {
    Alert.alert('Delete Review', 'Are you sure you want to delete your review?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api.delete(`/reviews/${reviewId}`);
            fetchReviews();
          } catch (err) {
            Alert.alert('Error', 'Failed to delete review');
          }
        },
      },
    ]);
  };

  // Rating distribution
  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((r) => r.rating === star).length,
  }));

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={reviews}
        keyExtractor={(i) => i._id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchReviews(); }} tintColor={COLORS.primary} />
        }
        ListHeaderComponent={
          <>
            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => navigation.goBack()}>
                <Text style={styles.backArrow}>←</Text>
              </TouchableOpacity>
              <Text style={styles.title} numberOfLines={1}>{itemName || 'Reviews'}</Text>
            </View>

            {/* Summary */}
            {!loading && totalReviews > 0 && (
              <View style={styles.summaryCard}>
                <View style={styles.avgRow}>
                  <Text style={styles.avgNumber}>{avgRating.toFixed(1)}</Text>
                  <View>
                    <StarRating rating={avgRating} size={20} showNumber={false} />
                    <Text style={styles.reviewCount}>{totalReviews} reviews</Text>
                  </View>
                </View>

                {/* Rating bars */}
                <View style={styles.bars}>
                  {ratingCounts.map(({ star, count }) => (
                    <View key={star} style={styles.barRow}>
                      <Text style={styles.barLabel}>{star}★</Text>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { width: totalReviews > 0 ? `${(count / totalReviews) * 100}%` : '0%' },
                          ]}
                        />
                      </View>
                      <Text style={styles.barCount}>{count}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            <TouchableOpacity
              style={styles.addReviewBtn}
              onPress={() => navigation.navigate('AddReview', { menuItemId, itemName })}
            >
              <Text style={styles.addReviewText}>+ Write a Review</Text>
            </TouchableOpacity>

            {loading && <ActivityIndicator color={COLORS.primary} style={{ marginTop: 20 }} />}
          </>
        }
        renderItem={({ item }) => (
          <View style={styles.reviewWrapper}>
            <ReviewCard review={item} />
            {user && item.userId === user._id && (
              <TouchableOpacity style={styles.deleteReviewBtn} onPress={() => handleDelete(item._id)}>
                <Text style={styles.deleteReviewText}>Delete</Text>
              </TouchableOpacity>
            )}
          </View>
        )}
        ListEmptyComponent={
          !loading && (
            <View style={styles.empty}>
              <Text style={styles.emptyEmoji}>⭐</Text>
              <Text style={styles.emptyText}>No reviews yet</Text>
              <Text style={styles.emptySub}>Be the first to share your experience!</Text>
            </View>
          )
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
    paddingBottom: 12,
    gap: 12,
  },
  backArrow: { fontSize: 24, color: COLORS.text, fontWeight: '700' },
  title: { fontSize: 20, fontWeight: '900', color: COLORS.text, flex: 1 },
  summaryCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginHorizontal: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  avgRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  avgNumber: { fontSize: 54, fontWeight: '900', color: COLORS.text },
  reviewCount: { fontSize: 13, color: COLORS.muted, marginTop: 4 },
  bars: { gap: 6 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { width: 24, fontSize: 12, color: COLORS.muted, textAlign: 'right' },
  barTrack: {
    flex: 1,
    height: 8,
    backgroundColor: '#F3F4F6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: { height: '100%', backgroundColor: '#F4A261', borderRadius: 4 },
  barCount: { width: 20, fontSize: 12, color: COLORS.muted, textAlign: 'right' },
  addReviewBtn: {
    marginHorizontal: 16,
    marginBottom: 12,
    backgroundColor: COLORS.accent,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  addReviewText: { color: '#FFF', fontWeight: '800', fontSize: 15 },
  list: { paddingBottom: 30 },
  reviewWrapper: { paddingHorizontal: 16 },
  deleteReviewBtn: {
    alignSelf: 'flex-end',
    marginTop: -4,
    marginBottom: 8,
    padding: 4,
  },
  deleteReviewText: { color: COLORS.primary, fontSize: 12, fontWeight: '700' },
  empty: { alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 17, fontWeight: '700', color: COLORS.text, marginBottom: 6 },
  emptySub: { fontSize: 13, color: COLORS.muted, textAlign: 'center' },
});

export default ReviewScreen;
