import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { OrdersList } from '@/components/orders/orders-list';

export const metadata = {
  title: 'My Orders | E-Commerce Store',
};

export default function OrdersPage() {
  return (
    <div className="container px-4 py-8">
      <Button variant="ghost" asChild className="mb-6">
        <Link href="/">
          <ArrowLeft className="mr-2 size-4" />
          Back to Home
        </Link>
      </Button>
      <h1 className="mb-8 text-2xl font-bold">My Orders</h1>
      <OrdersList />
    </div>
  );
}