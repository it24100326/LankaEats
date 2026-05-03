import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const StarRating = ({ rating = 0, size = 14, showNumber = true }) => {
  const fullStars = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.5;
  const emptyStars = 5 - fullStars - (hasHalf ? 1 : 0);

  return (
    <View style={styles.container}>
      {[...Array(fullStars)].map((_, i) => (
        <Text key={`full-${i}`} style={[styles.star, { fontSize: size }]}>★</Text>
      ))}
      {hasHalf && (
        <Text style={[styles.halfStar, { fontSize: size }]}>⯨</Text>
      )}
      {[...Array(Math.max(0, emptyStars))].map((_, i) => (
        <Text key={`empty-${i}`} style={[styles.emptyStar, { fontSize: size }]}>☆</Text>
      ))}
      {showNumber && rating > 0 && (
        <Text style={[styles.number, { fontSize: size - 1 }]}>
          {' '}{rating.toFixed(1)}
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  star: {
    color: '#F4A261',
    lineHeight: 20,
  },
  halfStar: {
    color: '#F4A261',
    lineHeight: 20,
  },
  emptyStar: {
    color: '#D1D5DB',
    lineHeight: 20,
  },
  number: {
    color: '#6B7280',
    fontWeight: '600',
  },
});

export default StarRating;
