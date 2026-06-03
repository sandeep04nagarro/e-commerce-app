'use client';

import { useAddresses } from '@/hooks/use-addresses';
import { Address } from '@/lib/types';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SavedAddressSelectorProps {
  selectedId: string | null;
  onSelect: (address: Address) => void;
  onDeselect: () => void;
}

export function SavedAddressSelector({ selectedId, onSelect, onDeselect }: SavedAddressSelectorProps) {
  const { addresses } = useAddresses();

  if (addresses.length === 0) {
    return (
      <p className="mb-4 text-sm text-muted-foreground">
        No saved addresses.{' '}
        <a href="/profile" className="text-primary underline underline-offset-2">
          Add one in your profile
        </a>{' '}
        for faster checkout.
      </p>
    );
  }

  return (
    <div className="mb-4">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Saved Addresses</p>
      <div className="flex flex-wrap gap-2">
        {addresses.map((addr) => (
          <button
            key={addr.id}
            type="button"
            onClick={() => selectedId === addr.id ? onDeselect() : onSelect(addr)}
            className={cn(
              'relative flex items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-muted/50',
              selectedId === addr.id
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'border-border'
            )}
          >
            {selectedId === addr.id && (
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
            )}
            <div>
              <p className="font-medium">{addr.fullName}</p>
              <p className="text-muted-foreground">{addr.address}, {addr.city}</p>
              <p className="text-muted-foreground">{addr.phone}</p>
              {addr.isDefault && (
                <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                  Default
                </span>
              )}
            </div>
          </button>
        ))}
        {selectedId && (
          <button
            type="button"
            onClick={onDeselect}
            className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground hover:bg-muted/50"
          >
            Enter manually
          </button>
        )}
      </div>
    </div>
  );
}
