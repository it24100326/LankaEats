const asyncHandler = require('express-async-handler');
const MenuItem = require('../models/MenuItem');

// @desc    Get all menu items (with optional category filter)
// @route   GET /api/menu
// @access  Public
const getMenuItems = asyncHandler(async (req, res) => {
  const { category, search } = req.query;
  const filter = {};

  if (category && category !== 'All') {
    filter.category = category;
  }

  if (search) {
    filter.name = { $regex: search, $options: 'i' };
  }

  const items = await MenuItem.find(filter).sort({ createdAt: -1 });
  res.json(items);
});

// @desc    Get single menu item
// @route   GET /api/menu/:id
// @access  Public
const getMenuItemById = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Menu item not found');
  }
  res.json(item);
});

// @desc    Create a menu item
// @route   POST /api/menu
// @access  Admin
const createMenuItem = asyncHandler(async (req, res) => {
  const { name, description, category, price, preparationTime, restaurant, isAvailable } = req.body;

  if (!name || !description || !category || !price || !preparationTime || !restaurant) {
    res.status(400);
    throw new Error('Please fill in all required fields');
  }

  // Use uploaded file path or provided URL
  let image = req.body.image || 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400';
  if (req.file) {
    image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  }

  const item = await MenuItem.create({
    name,
    description,
    category,
    price: Number(price),
    image,
    isAvailable: isAvailable !== undefined ? isAvailable : true,
    preparationTime: Number(preparationTime),
    restaurant,
  });

  res.status(201).json(item);
});

// @desc    Update a menu item
// @route   PUT /api/menu/:id
// @access  Admin
const updateMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Menu item not found');
  }

  const { name, description, category, price, preparationTime, restaurant, isAvailable } = req.body;

  item.name = name || item.name;
  item.description = description || item.description;
  item.category = category || item.category;
  item.price = price !== undefined ? Number(price) : item.price;
  item.preparationTime = preparationTime !== undefined ? Number(preparationTime) : item.preparationTime;
  item.restaurant = restaurant || item.restaurant;
  item.isAvailable = isAvailable !== undefined ? isAvailable : item.isAvailable;

  if (req.file) {
    item.image = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
  } else if (req.body.image) {
    item.image = req.body.image;
  }

  const updated = await item.save();
  res.json(updated);
});

// @desc    Delete a menu item
// @route   DELETE /api/menu/:id
// @access  Admin
const deleteMenuItem = asyncHandler(async (req, res) => {
  const item = await MenuItem.findById(req.params.id);
  if (!item) {
    res.status(404);
    throw new Error('Menu item not found');
  }
  await item.deleteOne();
  res.json({ message: 'Menu item deleted successfully' });
});

module.exports = { getMenuItems, getMenuItemById, createMenuItem, updateMenuItem, deleteMenuItem };
