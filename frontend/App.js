import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './app/context/AuthContext.js';
import { CartProvider } from './app/context/CartContext.js';
import AppNavigator from './app/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="dark" backgroundColor="#FFF8F0" />
        <AppNavigator />
      </CartProvider>
    </AuthProvider>
  );
}
