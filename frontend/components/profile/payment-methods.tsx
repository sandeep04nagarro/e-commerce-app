'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCards } from '@/hooks/use-cards';
import { useToastStore } from '@/lib/store/useToastStore';
import { SavedCard } from '@/lib/types';
import { VirtualCard } from './virtual-card';
import { AddCardDialog } from './add-card-dialog';
import { EditCardDialog } from './edit-card-dialog';
import { DeleteCardDialog } from './delete-card-dialog';

export function PaymentMethods() {
  const { cards, addCard, updateCard, deleteCard } = useCards();
  const addToast = useToastStore((state) => state.addToast);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<SavedCard | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteCardTarget, setDeleteCardTarget] = useState<SavedCard | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleAddCard = async (data: { cardNumber: string; cardholderName: string; expiry: string; isDefault: boolean }) => {
    await addCard({
      cardNumber: data.cardNumber,
      cardholderName: data.cardholderName,
      expiry: data.expiry,
      isDefault: data.isDefault,
    });
    setAddDialogOpen(false);
    addToast('Card added successfully', 'success');
  };

  const handleEditCard = async (id: string, updates: { cardholderName: string; expiry: string; isDefault: boolean }) => {
    await updateCard(id, updates);
    setEditDialogOpen(false);
    setEditingCard(null);
    addToast('Card updated successfully', 'success');
  };

  const handleDeleteCard = async () => {
    if (deleteCardTarget) {
      await deleteCard(deleteCardTarget.id);
      setDeleteDialogOpen(false);
      setDeleteCardTarget(null);
      addToast('Card deleted', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Payment Methods</h2>
        <Button onClick={() => setAddDialogOpen(true)} size="sm">
          <Plus className="mr-1 size-4" />
          Add Card
        </Button>
      </div>

      {cards.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No saved cards yet. Add one to speed up checkout.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <VirtualCard
              key={card.id}
              card={card}
              showActions
              onEdit={() => {
                setEditingCard(card);
                setEditDialogOpen(true);
              }}
              onDelete={() => {
                setDeleteCardTarget(card);
                setDeleteDialogOpen(true);
              }}
            />
          ))}
        </div>
      )}

      <AddCardDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} onSave={handleAddCard} />
      {editingCard && (
        <EditCardDialog open={editDialogOpen} onOpenChange={setEditDialogOpen} card={editingCard} onSave={handleEditCard} />
      )}
      <DeleteCardDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} onConfirm={handleDeleteCard} />
    </div>
  );
}
