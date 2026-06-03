'use client';

import { SavedCard, CardBrand } from '@/lib/types';

const brandGradients: Record<CardBrand, string> = {
  visa: 'from-[#1a1f71] to-[#1a3a8a]',
  mastercard: 'from-[#eb001b] to-[#f79e1b]',
  amex: 'from-[#2e7d32] to-[#4caf50]',
  discover: 'from-[#ff6000] to-[#ff8c00]',
  unknown: 'from-[#374151] to-[#4b5563]',
};

function formatCardNumber(lastFour: string): string {
  const masked = '•••• •••• •••• ';
  return masked + lastFour;
}

interface VirtualCardProps {
  card: SavedCard;
  selected?: boolean;
  onSelect?: () => void;
  showActions?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  compact?: boolean;
}

export function VirtualCard({ card, selected, onSelect, showActions, onEdit, onDelete, compact }: VirtualCardProps) {
  const gradient = brandGradients[card.brand] || brandGradients.unknown;

  return (
    <div
      role={onSelect ? 'button' : undefined}
      tabIndex={onSelect ? 0 : undefined}
      onKeyDown={onSelect ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(); } } : undefined}
      className={`relative overflow-hidden rounded-xl p-4 text-white shadow-lg transition-transform bg-gradient-to-br ${gradient} ${
        selected ? 'ring-2 ring-white ring-offset-2 ring-offset-background scale-[1.02]' : ''
      } ${onSelect ? 'cursor-pointer hover:scale-[1.02]' : ''} ${compact ? 'p-3' : 'p-4'}`}
      onClick={onSelect}
    >
      {card.isDefault && (
        <span className="absolute right-2 top-2 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide">
          Default
        </span>
      )}
      <div className="mb-3 flex items-center gap-1">
        <div className="size-6 rounded bg-yellow-300/60" />
        <div className="-ml-2 size-6 rounded bg-yellow-300/30" />
      </div>
      <p className={`mb-2 font-mono tracking-wider ${compact ? 'text-sm' : 'text-lg'}`}>
        {formatCardNumber(card.lastFour)}
      </p>
      <div className="flex items-end justify-between">
        <div>
          <p className={`font-medium ${compact ? 'text-xs' : 'text-sm'}`}>{card.cardholderName}</p>
        </div>
        <div className="text-right">
          <p className={`text-[10px] uppercase opacity-70 ${compact ? 'hidden' : ''}`}>VALID THRU</p>
          <p className={`font-mono ${compact ? 'text-xs' : 'text-sm'}`}>{card.expiry}</p>
        </div>
      </div>
      {showActions && (
        <div className="mt-3 flex gap-2 border-t border-white/20 pt-3">
          {onEdit && (
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              className="rounded-md bg-white/20 px-3 py-1 text-xs font-medium hover:bg-white/30 transition-colors"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="rounded-md bg-red-500/40 px-3 py-1 text-xs font-medium hover:bg-red-500/60 transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
