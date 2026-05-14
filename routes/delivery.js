const express = require('express');
const router = express.Router();
const { calculateDeliveryFee } = require('../services/deliveryService');

// POST /api/delivery/calculate — check delivery fee before placing order
router.post('/calculate', (req, res) => {
  try {
    const { lat, lng } = req.body;

    if (!lat || !lng) {
      return res.status(400).json({
        success: false,
        error: 'lat and lng are required'
      });
    }

    const result = calculateDeliveryFee(parseFloat(lat), parseFloat(lng));

    res.json({
      success: true,
      ...result,
      message: result.isFreeDelivery
        ? `Free delivery — you are ${result.distanceMiles} miles from our warehouse`
        : `Delivery fee: $${result.deliveryFee.toFixed(2)} — you are ${result.distanceMiles} miles away (free within 25 miles)`
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
