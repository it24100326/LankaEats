const mongoose = require('mongoose');

const deliverySchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: true,
      unique: true,
    },
    driverName: {
      type: String,
      required: [true, 'Driver name is required'],
      trim: true,
    },
    driverPhone: {
      type: String,
      required: [true, 'Driver phone is required'],
      trim: true,
    },
    status: {
      type: String,
      enum: ['Assigned', 'Picked Up', 'On the Way', 'Delivered'],
      default: 'Assigned',
    },
    estimatedTime: {
      type: Number,
      required: [true, 'Estimated time is required'],
      min: 1,
    },
    currentLocation: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Delivery', deliverySchema);
