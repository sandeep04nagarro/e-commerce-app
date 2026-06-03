import { CartContent } from '@/components/cart/cart-content';

export const metadata = {
  title: 'Shopping Cart | E-Commerce Store',
};

export default function CartPage() {
  return (
    <div className="container px-4 py-8">
      <CartContent />
    </div>
  );
}