import React, { useState, useEffect, useCallback } from "react";
import {Navigate, Link } from "react-router-dom";
import {EmbeddedCheckoutProvider, EmbeddedCheckout} from "@stripe/react-stripe-js"

import { useCart } from "@/context/CartContext";
import { FiLock, FiCreditCard } from "react-icons/fi";
import { loadStripe } from "@stripe/stripe-js";

import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

// Stripe Promise
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

// Reusable styles
const inputStyles =
  "w-full p-3 mt-2 bg-transparent text-brandEarth border border-stone-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brandRose focus:border-transparent transition-all font-sans tracking-wide";
const labelStyles =
  "text-xs font-bold font-sans uppercase tracking-widest text-brandEarth/70 block mt-5";

const CheckoutForm: React.FC<{ total: number }> = ({ total }) => {
  const stripe = useStripe();
const fetchClientSecret = useCallback(() => {
  return fetch("/create-checkout-session", {
    method: "POST",
  }).then((res) => res.json().then((data) => data.clientSecret));
}, [])
const options = {fetchClientSecret};


  return (
   <div id="checkout">
    <EmbeddedCheckoutProvider stripe={stripePromise} options={options}>
      <EmbeddedCheckout />
    </EmbeddedCheckoutProvider>
   </div>
  );
};

const Return: React.FC = () => {
  const [status, setStatus] = useState<"open" | "complete" |"success" | "cancel" | null>(null);
  const [customerEmail, setCustomerEmail] = useState<string | null>(null);

  useEffect(() => {
    const queryString = window.location.search;
    const urlParams = new URLSearchParams(queryString);
    const sessionId = urlParams.get("session_id");

    fetch(`/session-status?session_id=${sessionId}`).then((res) => res.json()).then((data) => {
      setStatus(data.status);
      setCustomerEmail(data.customer_email);
    });
  }, []);

  if(status === "open") {
    return (
      <Navigate to="/checkout" />
    )
  }
  if (status === "complete") {
    return (
      <section id="success">
<p>Thanks for shopping with us! A confirmation email will be sent to {customerEmail} shortly. If you have any questions, please email us at <a href="mailto:chandra@glowingflower.shop">chandra@glowingflowers.shop</a></p>
      </section>
    )
  }
}

const Checkout: React.FC = () => {
  const { items, totalPrice } = useCart();
  const [clientSecret, setClientSecret] = useState("");

  const subtotal = totalPrice;
  const tax = subtotal * 0.08; // Simulating an 8% tax rate
  const total = Number((subtotal + tax).toFixed(2));

  useEffect(() => {
    if (total > 0) {
      fetch("http://localhost:4242/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: total }),
      })
        .then((res) => res.json())
        .then((data) => setClientSecret(data.clientSecret));
    }
  }, [total]);

  // If they somehow get here with an empty cart, redirect them
  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto p-6 mt-12 mb-20 text-center animate-fade-in-up">
        <h2 className="text-3xl text-brandEarth mb-4">Your cart is empty</h2>
        <Link
          to="/"
          className="text-brandRose hover:text-brandEarth font-sans text-sm tracking-widest uppercase transition-colors"
        >
          Return to Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6 mt-18 lg:mt-20 mb-20 animate-fade-in-up">
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-3 mb-4">
          <FiLock className="text-3xl text-brandEarth" />
          <h2 className="text-4xl text-brandEarth">Secure Checkout</h2>
        </div>
        <div className="w-12 h-0.5 bg-brandSage mx-auto"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Left Column: Order Summary */}
        <div className="bg-brandCream/50 p-8 rounded-2xl border border-stone-200">
          <h3 className="text-xl font-bold text-brandEarth mb-6 border-b border-stone-200 pb-4">
            Order Summary
          </h3>

          <ul className="divide-y divide-stone-200 mb-6">
        {items.map((item, index) => (
              <li
                key={index}
                className="py-4 flex justify-between items-center"
              >
                <div className="flex items-center gap-4">
                  {/* Miniature thumbnail of the arrangement */}
                  <img
                    src={item.imgUrl}
                    alt={item.name}
                    className="w-12 h-12 object-cover rounded-md border border-stone-200"
                  />
                  <div>
                    <h4 className="font-semibold text-brandEarth">
                      {item.name}
                    </h4>
                    <p className="font-sans text-xs text-brandEarth/60 uppercase tracking-widest">
                  Qty: {item.quantity || 1}
                    </p>
                  </div>
                </div>
                <div className="font-semibold text-brandSage">
              ${(item.price * (item.quantity || 1)).toFixed(2)}
                </div>
              </li>
            ))}
          </ul>

          <div className="space-y-3 font-sans text-sm tracking-wide text-brandEarth/80 border-t border-stone-200 pt-4">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Estimated Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-lg font-bold text-brandEarth pt-3 border-t border-stone-200 mt-3">
              <span>Total</span>
              <span className="text-brandRose">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Details */}
        <div className="bg-white p-8 rounded-2xl shadow-sm border border-stone-100 h-full">
          <h3 className="flex items-center gap-2 text-xl font-bold text-brandEarth mb-6 border-b border-stone-100 pb-4">
            <FiCreditCard className="text-brandRose" />
            Payment Information
          </h3>

          {clientSecret ? (
            <Elements stripe={stripePromise}>
              <CheckoutForm total={total} />
            </Elements>
          ) : (
            <div className="text-center text-brandEarth/60 italic">
              <form action="/create-checkout-session" method="POST">
                <button
                  type="submit">Checkout</button>
                  </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Checkout;
