'use client';

import { useCards } from '@/hooks/use-cards';
import { SavedCard } from '@/lib/types';
import { VirtualCard } from '@/components/profile/virtual-card';
import { Check } from 'lucide-react';

interface SavedCardSelectorProps {
  selectedId: string | null;
  onSelect: (card: SavedCard) => void;
  onDeselect: () => void;
}

export function SavedCardSelector({ selectedId, onSelect, onDeselect }: SavedCardSelectorProps) {
  const { cards } = useCards();

  if (cards.length === 0) return null;

  return (
    <div className="mb-4">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Saved Cards</p>
      <div className="flex flex-wrap gap-3">
        {cards.map((card) => (
          <div key={card.id} className="relative w-64">
            <VirtualCard
              card={card}
              compact
              selected={selectedId === card.id}
              onSelect={() => selectedId === card.id ? onDeselect() : onSelect(card)}
            />
            {selectedId === card.id && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                <Check className="size-3" />
              </span>
            )}
          </div>
        ))}
        {selectedId && (
          <button
            type="button"
            onClick={onDeselect}
            className="flex items-center rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground hover:bg-muted/50"
          >
            Enter manually
          </button>
        )}
      </div>
    </div>
  );
}
