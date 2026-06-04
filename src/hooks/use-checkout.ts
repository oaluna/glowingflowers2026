import { useCallback } from 'react';
import { trpc } from '@/providers/trpc';
import { useCart } from '@/context/CartContext';
import type { CartItem } from '@/types';

export function useCheckout() {
  const { clearCart } = useCart();

  const createSession = trpc.stripe.createSession.useMutation({
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: (error) => {
      console.error('Checkout error:', error);
      alert(`Checkout failed: ${error.message}`);
    },
  });

  const checkout = useCallback(
    async (cartItems: CartItem[]) => {
      if (!cartItems.length) {
        alert('Your cart is empty');
        return;
      }

      try {
        const successUrl = `${window.location.origin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`;
        const cancelUrl = `${window.location.origin}/checkout/cancel`;

        await createSession.mutateAsync({
          items: cartItems.map((item) => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            image: item.imgUrl,
          })),
          successUrl,
          cancelUrl,
        });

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
