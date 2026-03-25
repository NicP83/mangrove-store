import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import prisma from '@/lib/prisma'
import Stripe from 'stripe'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch (err) {
    console.error('Webhook signature verification failed:', err)
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session

      const shipping = session.collected_information?.shipping_details
      const customer = session.customer_details

      await prisma.order.update({
        where: { stripeSessionId: session.id },
        data: {
          status: 'PAID',
          stripePaymentId: session.payment_intent as string,
          customerEmail: customer?.email ?? '',
          customerName: customer?.name ?? '',
          customerPhone: customer?.phone ?? null,
          shippingName: shipping?.name ?? customer?.name ?? '',
          shippingLine1: shipping?.address?.line1 ?? '',
          shippingLine2: shipping?.address?.line2 ?? null,
          shippingCity: shipping?.address?.city ?? '',
          shippingState: shipping?.address?.state ?? '',
          shippingPostal: shipping?.address?.postal_code ?? '',
          shippingCountry: shipping?.address?.country ?? 'AU',
          shipping: (session.shipping_cost?.amount_total ?? 0) / 100,
          total: session.amount_total! / 100,
        },
      })
      break
    }

    case 'checkout.session.expired': {
      const session = event.data.object as Stripe.Checkout.Session
      await prisma.order.update({
        where: { stripeSessionId: session.id },
        data: { status: 'CANCELLED' },
      })
      break
    }
  }

  return NextResponse.json({ received: true })
}
