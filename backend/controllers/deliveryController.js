const asyncHandler = require('express-async-handler');
const Delivery = require('../models/Delivery');
const Order = require('../models/Order');

// @desc    Create delivery record
// @route   POST /api/delivery
// @access  Admin
const createDelivery = asyncHandler(async (req, res) => {
  const { orderId, driverName, driverPhone, estimatedTime, currentLocation } = req.body;

  if (!orderId || !driverName || !driverPhone || !estimatedTime) {
    res.status(400);
    throw new Error('Order ID, driver name, driver phone, and estimated time are required');
  }

  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const existingDelivery = await Delivery.findOne({ orderId });
  if (existingDelivery) {
    res.status(400);
    throw new Error('Delivery record already exists for this order');
  }

  const delivery = await Delivery.create({
    orderId,
    driverName,
    driverPhone,
    estimatedTime: Number(estimatedTime),
    currentLocation: currentLocation || '',
    status: 'Assigned',
  });

  // Update order status to Out for Delivery
  order.status = 'Out for Delivery';
  await order.save();

  res.status(201).json(delivery);
});

// @desc    Track delivery by order ID
// @route   GET /api/delivery/:orderId
// @access  Private
const getDeliveryByOrder = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findOne({ orderId: req.params.orderId }).populate(
    'orderId',
    'status totalAmount deliveryAddress'
  );

  if (!delivery) {
    res.status(404);
    throw new Error('Delivery record not found for this order');
  }

  res.json(delivery);
});

// @desc    Update delivery status/info
// @route   PUT /api/delivery/:id
// @access  Admin
const updateDelivery = asyncHandler(async (req, res) => {
  const delivery = await Delivery.findById(req.params.id);
  if (!delivery) {
    res.status(404);
    throw new Error('Delivery record not found');
  }

  const { driverName, driverPhone, status, estimatedTime, currentLocation } = req.body;
  const validStatuses = ['Assigned', 'Picked Up', 'On the Way', 'Delivered'];

  if (status && !validStatuses.includes(status)) {
    res.status(400);
    throw new Error(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  delivery.driverName = driverName || delivery.driverName;
  delivery.driverPhone = driverPhone || delivery.driverPhone;
  delivery.status = status || delivery.status;
  delivery.estimatedTime = estimatedTime !== undefined ? Number(estimatedTime) : delivery.estimatedTime;
  delivery.currentLocation = currentLocation !== undefined ? currentLocation : delivery.currentLocation;

  // Sync order status when delivery is complete
  if (status === 'Delivered') {
    await Order.findByIdAndUpdate(delivery.orderId, { status: 'Delivered' });
  }

  const updated = await delivery.save();
  res.json(updated);
});

// @desc    Get all deliveries
// @route   GET /api/delivery
// @access  Admin
const getAllDeliveries = asyncHandler(async (req, res) => {
  const deliveries = await Delivery.find({})
    .populate('orderId', 'status totalAmount deliveryAddress userId')
    .sort({ createdAt: -1 });
  res.json(deliveries);
});

module.exports = { createDelivery, getDeliveryByOrder, updateDelivery, getAllDeliveries };
