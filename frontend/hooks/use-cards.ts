import { useCardStore } from '@/lib/store/useCardStore';
import { apiGetCards, apiCreateCard, apiUpdateCard, apiDeleteCard } from '@/lib/api';
import { SavedCard, CardBrand } from '@/lib/types';
import { useCallback } from 'react';

function detectBrand(cardNumber: string): CardBrand {
  const first = cardNumber.charAt(0);
  const firstTwo = cardNumber.slice(0, 2);
  const firstFour = cardNumber.slice(0, 4);
  if (first === '4') return 'visa';
  if (['51', '52', '53', '54', '55'].includes(firstTwo)) return 'mastercard';
  if (['34', '37'].includes(firstTwo)) return 'amex';
  if (firstFour === '6011' || firstTwo === '65') return 'discover';
  return 'unknown';
}

function extractLastFour(cardNumber: string): string {
  return cardNumber.replace(/\s/g, '').slice(-4);
}

export function useCards() {
  const {
    cards,
    loading,
    setCards,
    addCardLocal,
    updateCardLocal,
    deleteCardLocal,
    setLoading,
    getDefaultCard
  } = useCardStore();

  const hydrate = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGetCards();
      setCards(data);
    } catch (error) {
      console.error('Failed to fetch cards:', error);
      setLoading(false);
    }
  }, [setCards, setLoading]);

  const addCard = useCallback(async (data: { cardNumber: string; cardholderName: string; expiry: string; isDefault: boolean }) => {
    const brand = detectBrand(data.cardNumber);
    const lastFour = extractLastFour(data.cardNumber);
    const payload = {
      cardNumber: data.cardNumber,
      lastFour,
      cardholderName: data.cardholderName,
      expiry: data.expiry,
      brand,
      isDefault: data.isDefault,
    };
    const newCard = await apiCreateCard(payload);
    addCardLocal(newCard);
  }, [addCardLocal]);

  const updateCard = useCallback(async (id: string, updates: Partial<Omit<SavedCard, 'id' | 'lastFour' | 'brand' | 'cardNumber'>>) => {
    const current = cards.find((c) => c.id === id);
    if (!current) return;
    const merged = { ...current, ...updates };
    const updated = await apiUpdateCard(id, merged);
    updateCardLocal(id, updated);
  }, [cards, updateCardLocal]);

  const deleteCard = useCallback(async (id: string) => {
    await apiDeleteCard(id);
    deleteCardLocal(id);
  }, [deleteCardLocal]);

  return {
    cards,
    loading,
    addCard,
    updateCard,
    deleteCard,
    getDefaultCard,
    hydrate,
  };
}
