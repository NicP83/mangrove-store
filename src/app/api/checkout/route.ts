import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { stripe } from '@/lib/stripe'
import { generateOrderNumber } from '@/lib/utils'

type CartItem = {
  id: string
  name: string
  price: number
  quantity: number
  image: string
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { items } = body as { items: CartItem[] }

  if (!items || items.length === 0) {
    return NextResponse.json({ error: 'No items in cart' }, { status: 400 })
  }

  // Validate products exist and have stock
  const productIds = items.map(i => i.id)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
  })

  if (products.length !== items.length) {
    return NextResponse.json({ error: 'One or more products not found' }, { status: 400 })
  }

  type DbProduct = (typeof products)[number]
  const lineItems = items.map(item => {
    const product = products.find((p: DbProduct) => p.id === item.id)!
    return {
      price_data: {
        currency: 'aud',
        product_data: {
          name: product.name,
          images: product.images.slice(0, 1),
          metadata: { productId: product.id },
        },
        unit_amount: Math.round(product.price * 100),
      },
      quantity: item.quantity,
    }
  })

  const orderNumber = generateOrderNumber()
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items: lineItems,
    mode: 'payment',
    billing_address_collection: 'required',
    shipping_address_collection: {
      allowed_countries: ['AU'],
    },
    phone_number_collection: { enabled: true },
    success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/cart`,
    metadata: { orderNumber },
    invoice_creation: { enabled: true },
  })

  // Create pending order
  type DbProduct2 = (typeof products)[number]
  const subtotal = items.reduce((s, i) => {
    const p = products.find((p: DbProduct2) => p.id === i.id)!
    return s + p.price * i.quantity
  }, 0)

  await prisma.order.create({
    data: {
      id: session.id, // use session id as order id for easy lookup
      orderNumber,
      stripeSessionId: session.id,
      status: 'PENDING',
      customerEmail: '',
      customerName: '',
      shippingName: '',
      shippingLine1: '',
      shippingCity: '',
      shippingState: '',
      shippingPostal: '',
      shippingCountry: 'AU',
      subtotal,
      total: subtotal,
      items: {
        create: items.map(item => {
          const p = products.find((p: DbProduct2) => p.id === item.id)!
          return {
            productId: p.id,
            quantity: item.quantity,
            unitPrice: p.price,
            total: p.price * item.quantity,
            productName: p.name,
          }
        }),
      },
    },
  })

  return NextResponse.json({ url: session.url })
}
