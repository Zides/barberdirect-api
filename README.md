# Barberdirect API

REST API backend for **Barberdirect** — a barber supply ordering platform for VOSS Professional. Built with Node.js, Express, Square API, and MongoDB.

**Live app:** Built with FlutterFlow, connected to this backend for product catalog, ordering, and delivery management.

---

## What it does

Barberdirect is like UberEats but for barber supplies — customers can browse products, place orders, preorder items, and track delivery. This backend handles:

- Pulling the live product catalog from Square
- Calculating delivery fees based on customer location (free within 25 miles of our Dallas warehouse)
- Storing full order records in MongoDB including customer name, email, phone, and delivery address
- Tracking order status from pending through delivery
- Serving order history per customer

---

## API Endpoints

### Catalog
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/catalog` | Get all products from Square |
| GET | `/api/catalog?search=clipper` | Search products by keyword |
| GET | `/api/catalog/:id` | Get a single product by Square item ID |

### Orders
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/orders` | Place a new order |
| GET | `/api/orders/:id` | Get an order by ID |
| GET | `/api/orders/customer/:email` | Get order history for a customer |
| PATCH | `/api/orders/:id/status` | Update order status |

### Delivery
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/delivery/calculate` | Calculate delivery fee from coordinates |

### Health Check
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Check if the API is running |

---

## Delivery Fee Logic

Delivery is **free within 25 miles** of the VOSS Professional warehouse in Dallas, TX.

Beyond 25 miles: `$5.00 base fee + $0.50 per extra mile`

Distance is calculated using the **Haversine formula** — no external mapping API required.

---

## Tech Stack

- **Node.js + Express** — REST API server
- **MongoDB + Mongoose** — order storage and schema modeling
- **Square Catalog API** — live product data
- **Axios** — HTTP client for Square API calls
- **dotenv** — environment variable management
- **CORS** — cross-origin support for FlutterFlow app

---

## Project Structure

```
barberdirect-api/
├── server.js               # App entry point, MongoDB connection
├── routes/
│   ├── catalog.js          # Square catalog endpoints
│   ├── orders.js           # Order creation and management
│   └── delivery.js         # Delivery fee calculator
├── services/
│   ├── squareService.js    # Square API calls
│   └── deliveryService.js  # Haversine distance + fee logic
├── models/
│   └── Order.js            # Mongoose schema for orders
├── .env.example            # Environment variable template
└── .gitignore
```

---

## Getting Started

**1. Clone the repo and install dependencies**
```bash
git clone https://github.com/Zides/barberdirect-api.git
cd barberdirect-api
npm install
```

**2. Set up environment variables**
```bash
cp .env.example .env
# Add your Square access token and MongoDB URI to .env
```

**3. Run the server**
```bash
npm run dev   # development (nodemon)
npm start     # production
```

---

## Example Requests

**Place an order**
```json
POST /api/orders
{
  "customer": {
    "name": "Marcus Johnson",
    "email": "marcus@cutfresh.com",
    "phone": "214-555-0192",
    "address": {
      "street": "1234 Main St",
      "city": "Dallas",
      "state": "TX",
      "zip": "75201",
      "coordinates": { "lat": 32.7767, "lng": -96.7970 }
    }
  },
  "items": [
    {
      "squareItemId": "ABC123",
      "name": "BaByliss FX870 Clipper",
      "quantity": 2,
      "unitPrice": 209.00
    }
  ],
  "notes": "Leave at front desk"
}
```

**Check delivery fee**
```json
POST /api/delivery/calculate
{
  "lat": 33.0198,
  "lng": -96.6989
}
```

---

## Status Values

Orders move through the following statuses:
`pending` → `confirmed` → `preparing` → `out_for_delivery` → `delivered`

Can also be set to `cancelled` at any stage.

---

## Environment Variables

| Variable | Description |
|----------|-------------|
| `SQUARE_ACCESS_TOKEN` | Your Square Developer access token |
| `MONGODB_URI` | MongoDB connection string |
| `PORT` | Server port (default: 3000) |
