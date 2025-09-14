import {Stripe} from 'stripe'

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);


export const paymentMethod = async ({ paymentToken, courseName, category, currency, amount, quantity }) => {
  
  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price_data: {
          product_data: {
            name: courseName,
            description: category,
          },
          unit_amount: amount * 100,
          currency: currency,
        },
        quantity: quantity,
      },
    ],
    mode: 'payment',
    success_url: `http://localhost:5050/enrollment/success/${paymentToken}?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `http://localhost:5050/enrollment/cancel/${paymentToken}?session_id={CHECKOUT_SESSION_ID}`,
  });
  return session 
};


export const retriveSession = async (sessionId: any) => {
  const session = await stripe.checkout.sessions.retrieve(sessionId)
  return session
}