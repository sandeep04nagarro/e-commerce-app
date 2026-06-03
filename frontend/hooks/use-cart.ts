'use client';

import { useCartStore } from '@/lib/store/useCartStore';
import { useAuth } from '@/hooks/use-auth';
import { 
  apiGetCart, 
  apiAddCartItem, 
  apiUpdateCartItem, 
  apiRemoveCartItem, 
  apiClearCart 
} from '@/lib/api';
import { Product } from '@/lib/types';
import { useCallback } from 'react';

export function useCart() {
  const { 
    items, 
    loading, 
    setItems, 
    setLoading, 
    addItemLocal, 
    removeItemLocal, 
    updateQuantityLocal, 
    clearCartLocal,
    getTotal,
    getItemCount
  } = useCartStore();
  
  const { isAuthenticated } = useAuth();

  const hydrate = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const remoteItems = await apiGetCart();
      setItems(remoteItems);
    } catch {
      // fallback to local or handle error
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, setItems, setLoading]);

  const addItem = async (product: Product, quantity = 1) => {
    if (isAuthenticated) {
      try {
        const item = await apiAddCartItem(product, quantity);
        // Refresh items from server to ensure sync
        const remoteItems = await apiGetCart();
        setItems(remoteItems);
      } catch {
        addItemLocal(product, quantity);
      }
    } else {
      addItemLocal(product, quantity);
    }
  };

  const removeItem = async (productId: number) => {
    if (isAuthenticated) {
      try {
        await apiRemoveCartItem(productId);
      } catch {
        // handle error
      }
    }
    removeItemLocal(productId);
  };

  const updateQuantity = async (productId: number, quantity: number) => {
    if (quantity < 1) {
      return removeItem(productId);
    }
    if (isAuthenticated) {
      try {
        await apiUpdateCartItem(productId, quantity);
      } catch {
        // handle error
      }
    }
    updateQuantityLocal(productId, quantity);
  };

  const clearCart = async () => {
    if (isAuthenticated) {
      try {
        await apiClearCart();
      } catch {
        // handle error
      }
    }
    clearCartLocal();
  };

  return {
    items,
    loading,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    getTotal,
    getItemCount,
    hydrate
  };
}
