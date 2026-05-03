const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const MenuItem = require('../models/MenuItem');

// Helper: recalculate total
const recalcTotal = (cart) => {
  cart.totalAmount = cart.items.reduce((sum, i) => sum + i.price * i.quantity, 0);
};

// @desc    Get user cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ userId: req.user._id }).populate(
    'items.menuItemId',
    'name image isAvailable'
  );

  if (!cart) {
    cart = { userId: req.user._id, items: [], totalAmount: 0 };
  }

  res.json(cart);
});

// @desc    Add item to cart
// @route   POST /api/cart/add
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { menuItemId, quantity } = req.body;

  if (!menuItemId || !quantity || quantity < 1) {
    res.status(400);
    throw new Error('Menu item ID and valid quantity are required');
  }

  const menuItem = await MenuItem.findById(menuItemId);
  if (!menuItem) {
    res.status(404);
    throw new Error('Menu item not found');
  }
  if (!menuItem.isAvailable) {
    res.status(400);
    throw new Error('This item is currently not available');
  }

  let cart = await Cart.findOne({ userId: req.user._id });

  if (!cart) {
    cart = new Cart({ userId: req.user._id, items: [] });
  }

  const existingIndex = cart.items.findIndex(
    (i) => i.menuItemId.toString() === menuItemId
  );

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity += Number(quantity);
  } else {
    cart.items.push({ menuItemId, quantity: Number(quantity), price: menuItem.price });
  }

  recalcTotal(cart);
  await cart.save();

  const populated = await cart.populate('items.menuItemId', 'name image isAvailable');
  res.json(populated);
});

// @desc    Update item quantity in cart
// @route   PUT /api/cart/update/:itemId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;

  if (!quantity || quantity < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }

  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const item = cart.items.id(req.params.itemId);
  if (!item) {
    res.status(404);
    throw new Error('Cart item not found');
  }

  item.quantity = Number(quantity);
  recalcTotal(cart);
  await cart.save();

  const populated = await cart.populate('items.menuItemId', 'name image isAvailable');
  res.json(populated);
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/remove/:itemId
// @access  Private
const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ userId: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  cart.items = cart.items.filter(
    (i) => i._id.toString() !== req.params.itemId
  );

  recalcTotal(cart);
  await cart.save();

  const populated = await cart.populate('items.menuItemId', 'name image isAvailable');
  res.json(populated);
});

// @desc    Clear cart
// @route   DELETE /api/cart/clear
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndDelete({ userId: req.user._id });
  res.json({ message: 'Cart cleared successfully' });
});

module.exports = { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
