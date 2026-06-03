'use client';

import { useEffect } from 'react';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { useAuth } from '@/hooks/use-auth';
import { useCart } from '@/hooks/use-cart';
import { useAddresses } from '@/hooks/use-addresses';
import { useCards } from '@/hooks/use-cards';
import { useOrders } from '@/hooks/use-orders';

export function HydrateStores() {
  const { hydrate: hydrateAuth } = useAuth();
  const { hydrate: hydrateCart } = useCart();
  const { hydrate: hydrateAddresses } = useAddresses();
  const { hydrate: hydrateCards } = useCards();
  const { hydrate: hydrateOrders } = useOrders();
  
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    hydrateAuth();
  }, [hydrateAuth]);

  useEffect(() => {
    if (isAuthenticated) {
      hydrateAddresses();
      hydrateCards();
      hydrateOrders();
      hydrateCart();
    }
  }, [isAuthenticated, hydrateAddresses, hydrateCards, hydrateOrders, hydrateCart]);

  return null;
}
