"use client";

import { createContext, useContext, useState, useEffect } from "react";

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    if (typeof window === "undefined") {
      return [];
    }

    const savedCart = localStorage.getItem("cart");
    if (!savedCart) {
      return [];
    }

    try {
      return JSON.parse(savedCart);
    } catch (err) {
      console.error("Failed to parse cart from localStorage:", err);
      return [];
    }
  });
  const [deliveryAddress, setDeliveryAddress] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return localStorage.getItem("deliveryAddress") || "";
  });

  // Cart-ийг localStorage-д хадгалах
  useEffect(() => {
    if (cartItems.length === 0) {
      localStorage.removeItem("cart");
    } else {
      localStorage.setItem("cart", JSON.stringify(cartItems));
    }
  }, [cartItems]);

  useEffect(() => {
    const nextAddress = deliveryAddress.trim();

    if (!nextAddress) {
      localStorage.removeItem("deliveryAddress");
      return;
    }

    localStorage.setItem("deliveryAddress", nextAddress);
  }, [deliveryAddress]);

  // Cart-д item нэмэх
  const addToCart = (item) => {
    setCartItems((prev) => {
      const existingItem = prev.find((i) => i.id === item.id);
      if (existingItem) {
        return prev.map((i) =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  // Cart-аас item хасах
  const removeFromCart = (itemId) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));
  };

  // Cart-ийн quantity шинэчлэх
  const updateQuantity = (itemId, quantity) => {
    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === itemId ? { ...item, quantity } : item
      )
    );
  };

  // Cart-ийг цэвэрлэх
  const clearCart = () => {
    setCartItems([]);
    localStorage.removeItem("cart");
  };

  // Нийт үнэ тооцоолох
  const getTotalPrice = () => {
    return cartItems.reduce(
      (sum, item) => sum + (item.price || 0) * (item.quantity || 0),
      0
    );
  };

  // Cart-ийн item-ийн тоо
  const getCartItemCount = () => {
    return cartItems.reduce((sum, item) => sum + (item.quantity || 0), 0);
  };

  const value = {
    cartItems,
    deliveryAddress,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getTotalPrice,
    getCartItemCount,
    setDeliveryAddress,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Hook: Cart context ашиглах
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
