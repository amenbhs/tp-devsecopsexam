import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { Cart } from '../types';
import { cartService } from '../services/cartService';
import { useAuth } from './AuthContext';
import toast from 'react-hot-toast';
import { getErrorMessage } from '../services/api';

interface CartContextType {
  cart: Cart | null;
  itemCount: number;
  refreshCart: () => Promise<void>;
  addToCart: (productId: number, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: number, quantity: number) => Promise<void>;
  removeItem: (itemId: number) => Promise<void>;
  clearCart: () => Promise<void>;
  loading: boolean;
}

const emptyCart: Cart = { id: 0, items: [], subtotal: 0, shippingCost: 0, total: 0, itemCount: 0 };

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(null);
      return;
    }
    try {
      const data = await cartService.get();
      setCart(data);
    } catch {
      setCart(emptyCart);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = async (productId: number, quantity = 1) => {
    setLoading(true);
    try {
      const data = await cartService.addItem(productId, quantity);
      setCart(data);
      toast.success('Produit ajouté au panier');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (itemId: number, quantity: number) => {
    try {
      const data = await cartService.updateItem(itemId, quantity);
      setCart(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const removeItem = async (itemId: number) => {
    try {
      const data = await cartService.removeItem(itemId);
      setCart(data);
      toast.success('Produit retiré du panier');
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const clearCart = async () => {
    try {
      const data = await cartService.clear();
      setCart(data);
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        itemCount: cart?.itemCount ?? 0,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within CartProvider');
  return context;
}
