import { useOrderStore } from '@/lib/store/useOrderStore';
import { apiGetOrders, apiGetOrder, apiCreateOrder, apiDeleteOrder } from '@/lib/api';
import { CartItem, ShippingAddress, Order } from '@/lib/types';
import { useCallback } from 'react';

export function useOrders() {
  const {
    orders,
    loading,
    setOrders,
    addOrderLocal,
    deleteOrderLocal,
    setLoading
  } = useOrderStore();

  const hydrate = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGetOrders();
      setOrders(data);
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      setLoading(false);
    }
  }, [setOrders, setLoading]);

  const addOrder = useCallback(async (items: CartItem[], shippingAddress: ShippingAddress, total: number) => {
    try {
      const order = await apiCreateOrder(items, shippingAddress, total);
      addOrderLocal(order);
      return order;
    } catch (error) {
      console.error('Failed to create order:', error);
      return null;
    }
  }, [addOrderLocal]);

  const getOrder = useCallback(async (id: string) => {
    try {
      return await apiGetOrder(id);
    } catch (error) {
      console.error(`Failed to fetch order ${id}:`, error);
      return undefined;
    }
  }, []);

  const deleteOrder = useCallback(async (id: string) => {
    await apiDeleteOrder(id);
    deleteOrderLocal(id);
  }, [deleteOrderLocal]);

  return {
    orders,
    loading,
    addOrder,
    getOrder,
    deleteOrder,
    hydrate,
  };
}
