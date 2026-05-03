const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const MenuItem = require('../models/MenuItem');

// @desc    Add a review
// @route   POST /api/reviews
// @access  Private
const addReview = asyncHandler(async (req, res) => {
  const { menuItemId, rating, comment } = req.body;

  if (!menuItemId || !rating) {
    res.status(400);
    throw new Error('Menu item ID and rating are required');
  }

  if (rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('Rating must be between 1 and 5');
  }

  const menuItem = await MenuItem.findById(menuItemId);
  if (!menuItem) {
    res.status(404);
    throw new Error('Menu item not found');
  }

  const existing = await Review.findOne({ userId: req.user._id, menuItemId });
  if (existing) {
    res.status(400);
    throw new Error('You have already reviewed this item');
  }

  const review = await Review.create({
    userId: req.user._id,
    menuItemId,
    rating: Number(rating),
    comment: comment || '',
    userName: req.user.name || 'LankaEats User',
  });

  res.status(201).json(review);
});

// @desc    Get reviews for a menu item + average rating
// @route   GET /api/reviews/:menuItemId
// @access  Public
const getReviewsByItem = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ menuItemId: req.params.menuItemId }).sort({
    createdAt: -1,
  });

  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;

  res.json({
    reviews,
    avgRating: Math.round(avgRating * 10) / 10,
    totalReviews: reviews.length,
  });
});

// @desc    Edit a review
// @route   PUT /api/reviews/:id
// @access  Private (owner only)
const editReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  if (review.userId.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to edit this review');
  }

  const { rating, comment } = req.body;

  if (rating !== undefined) {
    if (rating < 1 || rating > 5) {
      res.status(400);
      throw new Error('Rating must be between 1 and 5');
    }
    review.rating = Number(rating);
  }

  if (comment !== undefined) review.comment = comment;

  const updated = await review.save();
  res.json(updated);
});

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private (owner or admin)
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  const isOwner = review.userId.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';

  if (!isOwner && !isAdmin) {
    res.status(403);
    throw new Error('Not authorized to delete this review');
  }

  await review.deleteOne();
  res.json({ message: 'Review deleted successfully' });
});

module.exports = { addReview, getReviewsByItem, editReview, deleteReview };
