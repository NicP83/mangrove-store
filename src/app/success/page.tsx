'use client'

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { Suspense } from 'react'

type Order = {
  orderNumber: string
  customerEmail: string
  customerName: string
  total: number
  items: { id: string; productName: string; quantity: number; unitPrice: number; total: number }[]
  shippingLine1: string
  shippingCity: string
  shippingState: string
  shippingPostal: string
}

function SuccessContent() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [order, setOrder] = useState<Order | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!sessionId) { setLoading(false); return }
    const poll = async (attempts = 0) => {
      const res = await fetch(`/api/orders?session_id=${sessionId}`)
      const data = await res.json()
      if (data.order && data.order.status !== 'PENDING') {
        setOrder(data.order)
        setLoading(false)
      } else if (attempts < 5) {
        setTimeout(() => poll(attempts + 1), 1500)
      } else {
        setOrder(data.order)
        setLoading(false)
      }
    }
    poll()
  }, [sessionId])

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="w-12 h-12 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mb-4" />
        <p className="text-gray-500 text-sm">Confirming your order...</p>
      </div>
    )
  }

  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Confirmed!</h1>
      {order ? (
        <>
          <p className="text-gray-500 mb-1">Thank you, <strong>{order.customerName || 'there'}</strong>!</p>
          <p className="text-gray-500 text-sm mb-6">
            Order <span className="font-mono font-semibold text-gray-700">#{order.orderNumber}</span> has been placed.
            {order.customerEmail && ` A confirmation will be sent to ${order.customerEmail}.`}
          </p>

          <div className="bg-white rounded-2xl border border-gray-100 text-left p-5 mb-6">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">Order Summary</h2>
            <div className="space-y-2 mb-4">
              {order.items.map(item => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-gray-600">{item.productName} × {item.quantity}</span>
                  <span className="font-medium">{formatPrice(item.total)}</span>
                </div>
              ))}
            </div>
            <div className="border-t pt-3 flex justify-between font-semibold">
              <span>Total</span>
              <span className="text-green-600">{formatPrice(order.total)}</span>
            </div>
          </div>

          {order.shippingLine1 && (
            <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-500 text-left mb-6">
              <p className="font-medium text-gray-700 mb-1">Shipping to</p>
              <p>{order.shippingLine1}</p>
              <p>{order.shippingCity} {order.shippingState} {order.shippingPostal}</p>
            </div>
          )}
        </>
      ) : (
        <p className="text-gray-500 mb-6">Your payment was successful. We'll be in touch soon.</p>
      )}

      <Link
        href="/"
        className="inline-block bg-green-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-green-700 transition-colors"
      >
        Continue Shopping
      </Link>
    </div>
  )
}

export default function SuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  )
}
