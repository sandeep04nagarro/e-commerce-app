'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SavedCard } from '@/lib/types';

interface EditCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: SavedCard;
  onSave: (id: string, updates: { cardholderName: string; expiry: string; isDefault: boolean }) => void;
}

export function EditCardDialog({ open, onOpenChange, card, onSave }: EditCardDialogProps) {
  const [cardholderName, setCardholderName] = useState(card.cardholderName);
  const [expiry, setExpiry] = useState(card.expiry);
  const [isDefault, setIsDefault] = useState(card.isDefault);

  useEffect(() => {
    setCardholderName(card.cardholderName);
    setExpiry(card.expiry);
    setIsDefault(card.isDefault);
  }, [card]);

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardholderName.trim() || !expiry.trim()) return;
    onSave(card.id, { cardholderName: cardholderName.trim(), expiry: expiry.trim(), isDefault });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Card</DialogTitle>
          <DialogDescription>Update card details.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <Label>Card Number</Label>
            <Input
              value={`•••• •••• •••• ${card.lastFour}`}
              disabled
              className="mt-1 font-mono text-muted-foreground"
            />
          </div>
          <div>
            <Label htmlFor="edit-card-name">Cardholder Name</Label>
            <Input
              id="edit-card-name"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
              className="mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="edit-card-expiry">Expiry</Label>
            <Input
              id="edit-card-expiry"
              placeholder="MM/YY"
              value={expiry}
              onChange={(e) => setExpiry(formatExpiry(e.target.value))}
              className="mt-1 font-mono"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="edit-card-default"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="edit-card-default">Set as default payment method</Label>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
