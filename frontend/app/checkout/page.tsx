import { CheckoutForm } from '@/components/checkout/checkout-form';

export const metadata = {
  title: 'Checkout | E-Commerce Store',
};

export default function CheckoutPage() {
  return (
    <div className="container px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold">Checkout</h1>
      <CheckoutForm />
    </div>
  );
}