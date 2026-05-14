const express = require('express');
const router = express.Router();
const { getCatalogItems, getCatalogItemById, searchCatalog } = require('../services/squareService');

// GET /api/catalog — get all products (optional ?search= query param)
router.get('/', async (req, res) => {
  try {
    const { search } = req.query;
    const items = search
      ? await searchCatalog(search)
      : await getCatalogItems();

    const formatted = items.map(item => ({
      id: item.id,
      name: item.item_data?.name || 'Unknown',
      description: item.item_data?.description || '',
      variations: (item.item_data?.variations || []).map(v => ({
        id: v.id,
        name: v.item_variation_data?.name || 'Regular',
        price: (v.item_variation_data?.price_money?.amount || 0) / 100,
        currency: v.item_variation_data?.price_money?.currency || 'USD'
      }))
    }));

    res.json({ success: true, count: formatted.length, products: formatted });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET /api/catalog/:id — get a single product by Square item ID
router.get('/:id', async (req, res) => {
  try {
    const item = await getCatalogItemById(req.params.id);
    res.json({ success: true, product: item });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
