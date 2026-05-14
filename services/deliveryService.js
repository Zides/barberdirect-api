// VOSS Professional warehouse — update with exact coordinates
const WAREHOUSE = {
  lat: 32.8635295,
  lng: -96.9017512,
  address: '2156 W Northwest Hwy Suite 300, Dallas, TX 75220'
};

const FREE_DELIVERY_MILES = 25;
const BASE_DELIVERY_FEE = 5.00;
const FEE_PER_EXTRA_MILE = 0.50;

function toRad(deg) {
  return deg * (Math.PI / 180);
}

// Haversine formula — calculates straight-line distance between two coordinates
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 3958.8; // Earth radius in miles
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function calculateDeliveryFee(customerLat, customerLng) {
  const distance = haversineDistance(
    WAREHOUSE.lat,
    WAREHOUSE.lng,
    customerLat,
    customerLng
  );

  const roundedDistance = Math.round(distance * 10) / 10;
  let fee = 0;

  if (distance > FREE_DELIVERY_MILES) {
    const extraMiles = distance - FREE_DELIVERY_MILES;
    fee = BASE_DELIVERY_FEE + (extraMiles * FEE_PER_EXTRA_MILE);
    fee = Math.round(fee * 100) / 100;
  }

  return {
    distanceMiles: roundedDistance,
    deliveryFee: fee,
    isFreeDelivery: fee === 0,
    freeDeliveryThresholdMiles: FREE_DELIVERY_MILES
  };
}

module.exports = { calculateDeliveryFee };
