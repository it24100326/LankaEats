const express = require('express');
const router = express.Router();
const {
  createDelivery,
  getDeliveryByOrder,
  updateDelivery,
  getAllDeliveries,
} = require('../controllers/deliveryController');
const { protect, adminOnly } = require('../middleware/authMiddleware');

router.post('/', protect, adminOnly, createDelivery);
router.get('/', protect, adminOnly, getAllDeliveries);
router.get('/:orderId', protect, getDeliveryByOrder);
router.put('/:id', protect, adminOnly, updateDelivery);

module.exports = router;
