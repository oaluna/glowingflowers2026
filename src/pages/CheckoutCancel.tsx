import { Link } from 'react-router';
import { XCircle, ShoppingBag, ArrowLeft } from 'lucide-react';

export default function CheckoutCancel() {
  return (
    <div className="min-h-screen bg-blush-100 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-blush-200 rounded-full flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-10 h-10 text-taupe" />
          </div>
          <h1 className="font-serif text-3xl text-espresso mb-2">
            Checkout Cancelled
          </h1>
          <p className="font-sans text-taupe">
            Your payment was not completed. Your cart has been saved.
          </p>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-card mb-6">
          <div className="space-y-4 text-center">
            <p className="font-sans text-taupe leading-relaxed">
              No worries! Your items are still in your cart. You can complete your purchase anytime.
            </p>
            <div className="pt-2">
              <p className="font-sans text-xs text-taupe">
                Need help? Contact us at{' '}
                <a
                  href="mailto:hello@glowingflowers.shop"
                  className="text-coral hover:underline"
                >
                  hello@glowingflowers.shop
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Link
            to="/"
            className="btn-primary w-full flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-4 h-4" />
            Return to Cart
          </Link>
          <Link
            to="/"
            className="btn-secondary w-full flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
