import { useAddressStore } from '@/lib/store/useAddressStore';
import { apiGetAddresses, apiCreateAddress, apiUpdateAddress, apiDeleteAddress } from '@/lib/api';
import { Address } from '@/lib/types';
import { useCallback } from 'react';

export function useAddresses() {
  const { 
    addresses, 
    loading, 
    setAddresses, 
    addAddressLocal, 
    updateAddressLocal, 
    deleteAddressLocal,
    setLoading,
    getDefaultAddress
  } = useAddressStore();

  const hydrate = useCallback(async () => {
    try {
      setLoading(true);
      const data = await apiGetAddresses();
      setAddresses(data);
    } catch (error) {
      console.error('Failed to fetch addresses:', error);
      setLoading(false);
    }
  }, [setAddresses, setLoading]);

  const addAddress = useCallback(async (address: Omit<Address, 'id'>) => {
    const newAddress = await apiCreateAddress(address);
    addAddressLocal(newAddress);
  }, [addAddressLocal]);

  const updateAddress = useCallback(async (id: string, updates: Partial<Address>) => {
    const current = addresses.find((a) => a.id === id);
    if (!current) return;
    const merged = { ...current, ...updates };
    const updated = await apiUpdateAddress(id, merged);
    updateAddressLocal(id, updated);
  }, [addresses, updateAddressLocal]);

  const deleteAddress = useCallback(async (id: string) => {
    await apiDeleteAddress(id);
    deleteAddressLocal(id);
  }, [deleteAddressLocal]);

  return {
    addresses,
    loading,
    addAddress,
    updateAddress,
    deleteAddress,
    getDefaultAddress,
    hydrate,
  };
}
