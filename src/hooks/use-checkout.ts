import { useCallback } from 'react';
import { trpc } from '@/providers/trpc';
import { useCart } from '@/context/CartContext';
import type { CartItem } from '@/types';

interface SessionData {
  url?: string;
}

interface StripeCheckoutItem {
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface CreateSessionArgs {
  items: StripeCheckoutItem[];
  successUrl: string;
  cancelUrl: string;
}

interface UseCheckoutResult {
  checkout: (cartItems: CartItem[]) => Promise<void>;
  isLoading: boolean;
  isError: boolean;
  error: unknown;
}

export function useCheckout() {
  const { clearCart } = useCart();

  const createSession = trpc.stripe.createSession.useMutation({
    onSuccess: (data: SessionData) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error: Error) => {
      console.error('Checkout error:', error);
      alert(`Checkout failed: ${error.message}`);
    },
  });

  const checkout = useCallback(
    async (cartItems: CartItem[]): Promise<void> => {
      if (!cartItems.length) {
        alert('Your cart is empty');
        return;
      }

      try {
        const successUrl = `${window.location.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${window.location.origin}/checkout/cancel`;

        await createSession.mutateAsync({
          items: cartItems.map((item): StripeCheckoutItem => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.imgUrl,
          })),
          successUrl,
          cancelUrl,
        } as CreateSessionArgs);

        clearCart();
      } catch (error) {
        console.error('Checkout failed:', error);
      }
    },
    [createSession, clearCart]
  );

  return {
    checkout,
    isLoading: createSession.isPending,
    isError: createSession.isError,
    error: createSession.error,
  };
}
