import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'

// Look up order by session ID (for success page)
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const sessionId = searchParams.get('session_id')

  if (!sessionId) {
    return NextResponse.json({ error: 'session_id required' }, { status: 400 })
  }

  const order = await prisma.order.findUnique({
    where: { stripeSessionId: sessionId },
    include: { items: true },
  })

  if (!order) {
    return NextResponse.json({ error: 'Order not found' }, { status: 404 })
  }

  return NextResponse.json({ order })
}
