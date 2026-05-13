import React, { createContext, useContext, useState, type ReactNode } from 'react';

// Definimos qué datos tiene cada producto en el carrito
export interface CartItem {
  id: string;
  shirtColor: string;
  logo: string; // Base64 de la imagen
  price: number;
  quantity: number;
  size: string;
  model: string;
}

interface CartContextType {
  cart: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  total: number;
  isCartOpen: boolean;
  setIsCartOpen: (isOpen: boolean) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const addToCart = (newItem: CartItem) => {
    setCart((prevCart) => {
      // Si el producto ya existe (mismo color, logo, talla y modelo), aumentamos cantidad
      const existingItem = prevCart.find(
        item => item.logo === newItem.logo && 
                item.shirtColor === newItem.shirtColor &&
                item.size === newItem.size &&
                item.model === newItem.model
      );
      if (existingItem) {
        return prevCart.map(item => 
          item.id === existingItem.id ? { ...item, quantity: item.quantity + newItem.quantity } : item
        );
      }
      return [...prevCart, newItem];
    });
    setIsCartOpen(true); // Open cart automatically when adding
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => setCart([]);

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, total, isCartOpen, setIsCartOpen }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart debe usarse dentro de un CartProvider");
  return context;
};