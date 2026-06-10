import stripe from "stripe";
('sk_test_51TgAN5AcBppNH3ZctEPNvIQj8wTMCFmEmRaphTMpexc0smQja0iWGruXq7Kjscn0waOYTOEP82hZjTs01CQJ1D5W00P6IFymoZ');
import express from 'express';
const app = express();
app.use(express.json());

const YOUR_DOMAIN = 'http://localhost:4242';

app.post('/create-checkout-session', async (req, res) => {
  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        // Provide the exact Price ID (for example, price_1234) of the product you want to sell
        price: Product.price,
        quantity: 1,
      },``
    ],
    mode: 'payment',
    success_url: `${YOUR_DOMAIN}?success=true`,
    cancel_url: `${YOUR_DOMAIN}?canceled=true`,
    automatic_tax: {enabled: true},
  });

  res.redirect(303, session.url);
});

app.listen(4242, () => console.log('Running on port 4242'));