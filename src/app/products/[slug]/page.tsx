'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { useCart } from '@/lib/cart-context'
import { formatPrice } from '@/lib/utils'

type Product = {
  id: string
  name: string
  slug: string
  description: string
  longDescription: string | null
  price: number
  compareAtPrice: number | null
  images: string[]
  category: string
  sku: string
  unit: string | null
  volume: string | null
  inventory: number
  featured: boolean
  tags: string[]
}

export default function ProductPage() {
  const { slug } = useParams<{ slug: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [loading, setLoading] = useState(true)
  const [selectedImage, setSelectedImage] = useState(0)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const { addItem } = useCart()

  useEffect(() => {
    fetch(`/api/products/${slug}`)
      .then(r => r.json())
      .then(data => setProduct(data.product ?? null))
      .finally(() => setLoading(false))
  }, [slug])

  const handleAdd = () => {
    if (!product) return
    for (let i = 0; i < qty; i++) {
      addItem({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        image: product.images[0] ?? '',
        unit: product.unit,
      })
    }
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 animate-pulse">
        <div className="grid md:grid-cols-2 gap-10">
          <div className="aspect-square bg-gray-100 rounded-2xl" />
          <div className="space-y-4">
            <div className="h-6 bg-gray-100 rounded w-1/3" />
            <div className="h-8 bg-gray-100 rounded w-2/3" />
            <div className="h-4 bg-gray-100 rounded w-full" />
            <div className="h-4 bg-gray-100 rounded w-3/4" />
          </div>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="text-5xl mb-4">😕</div>
        <h1 className="text-xl font-semibold text-gray-900 mb-2">Product not found</h1>
        <Link href="/" className="text-green-600 hover:underline text-sm">Back to shop</Link>
      </div>
    )
  }

  const discount = product.compareAtPrice
    ? Math.round((1 - product.price / product.compareAtPrice) * 100)
    : null

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-gray-400 mb-6">
        <Link href="/" className="hover:text-green-600 transition-colors">Shop</Link>
        <span>/</span>
        <span className="text-gray-600">{product.category}</span>
        <span>/</span>
        <span className="text-gray-900 truncate max-w-[200px]">{product.name}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10 bg-white rounded-3xl border border-gray-100 p-6 md:p-8">
        {/* Images */}
        <div>
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-gray-50 mb-3">
            {product.images[selectedImage] ? (
              <Image
                src={product.images[selectedImage]}
                alt={product.name}
                fill
                className="object-cover"
                priority
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-7xl">🧴</div>
            )}
            {discount && (
              <div className="absolute top-3 left-3 bg-red-500 text-white text-sm font-semibold px-2.5 py-1 rounded-full">
                -{discount}%
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedImage(i)}
                  className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-colors ${
                    selectedImage === i ? 'border-green-500' : 'border-transparent'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="text-xs text-green-600 font-semibold uppercase tracking-widest mb-1">{product.category}</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">{product.name}</h1>
          {(product.volume || product.unit) && (
            <p className="text-sm text-gray-400 mb-3">{[product.volume, product.unit].filter(Boolean).join(' · ')}</p>
          )}

          <div className="flex items-baseline gap-3 mb-4">
            <span className="text-3xl font-bold text-gray-900">{formatPrice(product.price)}</span>
            {product.compareAtPrice && (
              <span className="text-lg text-gray-400 line-through">{formatPrice(product.compareAtPrice)}</span>
            )}
          </div>

          <p className="text-gray-600 text-sm leading-relaxed mb-4">{product.description}</p>

          {product.longDescription && (
            <div className="text-sm text-gray-500 leading-relaxed mb-4 border-t pt-4">
              {product.longDescription}
            </div>
          )}

          {/* Stock */}
          <div className="flex items-center gap-2 mb-5">
            <div className={`w-2 h-2 rounded-full ${product.inventory > 0 ? 'bg-green-500' : 'bg-red-400'}`} />
            <span className="text-sm text-gray-500">
              {product.inventory > 10
                ? 'In stock'
                : product.inventory > 0
                ? `Only ${product.inventory} left`
                : 'Out of stock'}
            </span>
          </div>

          {/* Qty + Add */}
          {product.inventory > 0 && (
            <div className="flex items-center gap-3 mb-4">
              <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                <button
                  onClick={() => setQty(q => Math.max(1, q - 1))}
                  className="px-3 py-2.5 text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >−</button>
                <span className="px-3 py-2.5 text-sm font-semibold min-w-[2.5rem] text-center">{qty}</span>
                <button
                  onClick={() => setQty(q => Math.min(product.inventory, q + 1))}
                  className="px-3 py-2.5 text-gray-500 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                >+</button>
              </div>
              <button
                onClick={handleAdd}
                className={`flex-1 py-3 rounded-xl font-semibold text-sm transition-all ${
                  added
                    ? 'bg-green-100 text-green-700'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {added ? '✓ Added to cart' : 'Add to Cart'}
              </button>
            </div>
          )}

          {/* SKU */}
          <p className="text-xs text-gray-400">SKU: {product.sku}</p>

          {product.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {product.tags.map(tag => (
                <span key={tag} className="text-xs bg-gray-100 text-gray-500 px-2 py-1 rounded-full">{tag}</span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
