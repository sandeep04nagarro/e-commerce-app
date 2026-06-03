'use client';

import { useEffect, useState, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Package, CheckCircle2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useOrders } from '@/hooks/use-orders';
import { useAuth } from '@/hooks/use-auth';
import { useToastStore } from '@/lib/store/useToastStore';
import { Order } from '@/lib/types';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  shipped: 'bg-purple-500',
  delivered: 'bg-green-500',
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { getOrder, deleteOrder } = useOrders();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const addToast = useToastStore((state) => state.addToast);
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    setLoading(true);
    getOrder(id).then((foundOrder) => {
      if (foundOrder) {
        setOrder(foundOrder);
      }
    }).finally(() => setLoading(false));
  }, [isAuthenticated, authLoading, router, getOrder, id]);

  const handleConfirmDelete = async () => {
    await deleteOrder(id);
    addToast('Order deleted', 'success');
    setDeleteDialogOpen(false);
    router.push('/orders');
  };

  if (loading) {
    return (
      <div className="container flex flex-col items-center justify-center px-4 py-16 text-center">
        <div className="mb-4 size-12 animate-spin rounded-full border-4 border-muted border-t-primary" />
        <h2 className="text-xl font-semibold text-muted-foreground">Loading order...</h2>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container flex flex-col items-center justify-center px-4 py-16 text-center">
        <Package className="mb-4 size-16 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">Order not found</h2>
        <Button asChild className="mt-4">
          <Link href="/orders">View All Orders</Link>
        </Button>
      </div>
    );
  }

  const statusSteps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = statusSteps.indexOf(order.status);

  const isNewOrder = new Date().getTime() - new Date(order.createdAt).getTime() < 10000;

  return (
    <div className="container px-4 py-8">
      {isNewOrder && (
        <div className="mb-8 flex flex-col items-center justify-center rounded-lg border border-green-200 bg-green-50 p-8 text-center animate-in fade-in zoom-in duration-500">
          <CheckCircle2 className="mb-4 size-12 text-green-600" />
          <h1 className="text-2xl font-bold text-green-900">Thank you for your order!</h1>
          <p className="mt-2 text-green-700">
            Your order has been placed successfully. We&apos;ll send you an email confirmation shortly.
          </p>
        </div>
      )}

      <Button variant="ghost" asChild className="mb-6">
        <Link href="/orders">
          <ArrowLeft className="mr-2 size-4" />
          Back to Orders
        </Link>
      </Button>

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{order.id}</h1>
          <p className="text-muted-foreground">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={statusColors[order.status]}>{order.status}</Badge>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => setDeleteDialogOpen(true)}
            aria-label="Delete order"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {/* Order Timeline */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Order Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            {statusSteps.map((step, index) => (
              <div key={step} className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                    index <= currentStep
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {index + 1}
                </div>
                <span className="mt-2 text-xs capitalize text-muted-foreground">{step}</span>
              </div>
            ))}
          </div>
          <div className="relative mt-4 h-2 rounded-full bg-muted">
            <div
              className="absolute h-full rounded-full bg-primary transition-all"
              style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Order Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items.map((item) => (
                <div key={item.product.id} className="flex gap-4 border-b pb-4 last:border-0">
                  <div className="relative h-20 w-20 shrink-0 rounded-md border bg-muted/50 p-2">
                    <Image
                      src={item.product.image}
                      alt={item.product.title}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="flex-1">
                    <Link
                      href={`/product/${item.product.id}`}
                      className="line-clamp-2 text-sm font-medium hover:text-muted-foreground"
                    >
                      {item.product.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      ${item.product.price.toFixed(2)} x {item.quantity}
                    </p>
                  </div>
                  <div className="shrink-0 font-semibold">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Shipping & Payment Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p className="font-medium">{order.shippingAddress.fullName}</p>
              <p className="text-muted-foreground">{order.shippingAddress.address}</p>
              <p className="text-muted-foreground">
                {order.shippingAddress.city}, {order.shippingAddress.postalCode}
              </p>
              <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>Included</span>
              </div>
              <div className="border-t pt-2 mt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this order? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
