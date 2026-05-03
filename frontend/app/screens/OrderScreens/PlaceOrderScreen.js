import React from 'react';
import CheckoutScreen from '../CartScreens/CheckoutScreen';

// PlaceOrderScreen delegates to CheckoutScreen
// which handles: address input, COD payment, order summary, and POST /api/orders
export default CheckoutScreen;
