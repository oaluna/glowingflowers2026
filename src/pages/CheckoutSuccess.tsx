import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CheckCircle, Home, ShoppingBag, Loader2 } from 'lucide-react';
import { trpc } from '@/providers/trpc';
import { useCart } from '@/context/CartContext';

export default function CheckoutSuccess() {
  const [searchParams] = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const { clearCart } = useCart();

  // Clear cart on mount (payment was successful)
  useEffect(() => {
    clearCart();
  }, [clearCart]);

  const { data: sessionData, isLoading } = trpc.stripe.getSession.useQuery(
    { sessionId: sessionId || '' },
    {
      enabled: !!sessionId,
      retry: 2,
      retryDelay: 1000,
    }
  );

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(cents / 100);
  };

  // Safely get shipping address from session
  const getShippingDisplay = (): string | null => {
    if (!sessionData) return null;
    const raw = sessionData as unknown as Record<string, unknown>;
    const shipping = raw.shipping as Record<string, unknown> | undefined;
    if (!shipping) return null;

    const address = shipping.address as Record<string, string> | undefined;
    if (!address) return null;

    return [
      address.line1,
      address.line2,
      address.city,
      address.state,
      address.postal_code,
      address.country,
    ]
      .filter(Boolean)
      .join(', ');
  };

  return (
    <div className="min-h-screen bg-blush-100 flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        {/* Success Icon */}
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="font-serif text-3xl text-espresso mb-2">
            Thank You!
          </h1>
          <p className="font-sans text-taupe">
            Your order has been placed successfully.
          </p>
        </div>

        {/* Order Details Card */}
        <div className="bg-white rounded-3xl p-8 shadow-card mb-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 text-coral animate-spin" />
              <span className="ml-3 font-sans text-taupe">Retrieving order details...</span>
            </div>
          ) : sessionData ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-4 border-b border-espresso/10">
                <span className="font-sans text-sm text-taupe">Order Status</span>
                <span
                  className={`font-sans text-sm font-medium px-3 py-1 rounded-full ${
                    sessionData.payment_status === 'paid'
                      ? 'bg-green-100 text-green-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {sessionData.payment_status === 'paid' ? 'Paid' : sessionData.payment_status}
                </span>
              </div>

              {sessionData.customer_details?.email && (
                <div className="flex items-center justify-between pb-4 border-b border-espresso/10">
                  <span className="font-sans text-sm text-taupe">Email</span>
                  <span className="font-sans text-sm text-espresso">
                    {sessionData.customer_details.email}
                  </span>
                </div>
              )}

              {sessionData.customer_details?.name && (
                <div className="flex items-center justify-between pb-4 border-b border-espresso/10">
                  <span className="font-sans text-sm text-taupe">Customer</span>
                  <span className="font-sans text-sm text-espresso">
                    {sessionData.customer_details.name}
                  </span>
                </div>
              )}

              {/* Shipping Address */}
              {(() => {
                const addr = getShippingDisplay();
                return addr ? (
                  <div className="pb-4 border-b border-espresso/10">
                    <span className="font-sans text-sm text-taupe block mb-1">Shipping Address</span>
                    <span className="font-sans text-sm text-espresso">{addr}</span>
                  </div>
                ) : null;
              })()}

              {/* Line Items */}
              {sessionData.line_items?.data && sessionData.line_items.data.length > 0 && (
                <div className="pb-4 border-b border-espresso/10">
                  <span className="font-sans text-sm text-taupe block mb-2">Items</span>
                  <div className="space-y-2">
                    {sessionData.line_items.data.map((item: any, idx: number) => (
                      <div key={idx} className="flex justify-between">
                        <span className="font-sans text-sm text-espresso">
                          {item.description || 'Item'}
                          {' '}
                          <span className="text-taupe">x{item.quantity}</span>
                        </span>
                        <span className="font-sans text-sm text-espresso">
                          {formatPrice(item.amount_total)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="font-sans text-sm text-taupe">Total Paid</span>
                <span className="font-serif text-2xl text-espresso">
                  {formatPrice(sessionData.amount_total || 0)}
                </span>
              </div>

              <div className="pt-4 text-center bg-blush-100 rounded-2xl p-4">
                <p className="font-sans text-xs text-taupe">
                  A confirmation has been sent to your email. We'll prepare your flowers with care!
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-6">
              <p className="font-sans text-taupe mb-2">
                Your payment was successful!
              </p>
              <p className="font-sans text-xs text-taupe">
                Order details are being processed. Check your email for confirmation.
              </p>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <Link to="/" className="btn-primary w-full flex items-center justify-center gap-2">
            <ShoppingBag className="w-4 h-4" />
            Continue Shopping
          </Link>
          <Link
            to="/"
            className="w-full py-3 text-center font-sans text-sm text-taupe hover:text-coral transition-colors flex items-center justify-center gap-2"
          >
            <Home className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
