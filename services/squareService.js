const axios = require('axios');

const squareClient = axios.create({
  baseURL: 'https://connect.squareup.com/v2',
  headers: {
    'Authorization': `Bearer ${process.env.SQUARE_ACCESS_TOKEN}`,
    'Content-Type': 'application/json',
    'Square-Version': '2024-01-18'
  }
});

async function getCatalogItems() {
  try {
    const response = await squareClient.get('/catalog/list', {
      params: { types: 'ITEM' }
    });
    return response.data.objects || [];
  } catch (error) {
    throw new Error(`Square API error: ${error.response?.data?.errors?.[0]?.detail || error.message}`);
  }
}

async function getCatalogItemById(itemId) {
  try {
    const response = await squareClient.get(`/catalog/object/${itemId}`);
    return response.data.object;
  } catch (error) {
    throw new Error(`Square API error: ${error.response?.data?.errors?.[0]?.detail || error.message}`);
  }
}

async function searchCatalog(query) {
  try {
    const response = await squareClient.post('/catalog/search', {
      text_filter: { keyword: query },
      object_types: ['ITEM']
    });
    return response.data.objects || [];
  } catch (error) {
    throw new Error(`Square API error: ${error.response?.data?.errors?.[0]?.detail || error.message}`);
  }
}

module.exports = { getCatalogItems, getCatalogItemById, searchCatalog };
