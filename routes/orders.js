const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const { calculateDeliveryFee } = require('../services/deliveryService');

// POST /api/orders — place a new order
router.post('/', async (req, res) => {
  try {
    const { customer, items, isPreorder, preorderDate, notes } = req.body;

    if (!customer || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Customer info and at least one item are required'
      });
    }

    // Calculate subtotal from items
    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity, 0
    );

    // Auto-calculate delivery fee if coordinates are provided
    let deliveryFee = 0;
    let deliveryDistanceMiles = 0;

    if (customer.address?.coordinates?.lat && customer.address?.coordinates?.lng) {
      const delivery = calculateDeliveryFee(
        customer.address.coordinates.lat,
        customer.address.coordinates.lng
      );
      deliveryFee = delivery.deliveryFee;
      deliveryDistanceMiles = delivery.distanceMiles;
    }

    const total = subtotal + deliveryFee;

    const order = new Order({
      customer,
      items: items.map(item => ({
        ...item,
        totalPrice: item.unitPrice * item.quantity
      })),
      subtotal: Math.round(subtotal * 100) / 100,
      deliveryFee,
      total: Math.round(total * 100) / 100,
      deliveryDistanceMiles,
      isPreorder: isPreorder || false,
      preorderDate,
      notes,
      status: 'pending'
    });

    await order.save();

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      orderId: order._id,
      subtotal: order.subtotal,
      deliveryFee: order.deliveryFee,
      total: order.total,
      status: order.status
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/orders/:id — get a single order by ID
router.get('/:id', async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }
    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/orders/customer/:email — get order history for a customer
router.get('/customer/:email', async (req, res) => {
  try {
    const orders = await Order.find({ 'customer.email': req.params.email })
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, orders });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PATCH /api/orders/:id/status — update order status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const valid = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

    if (!valid.includes(status)) {
      return res.status(400).json({ success: false, error: 'Invalid status value' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ success: false, error: 'Order not found' });
    }

    res.json({ success: true, order });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
