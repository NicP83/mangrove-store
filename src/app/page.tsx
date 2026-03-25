'use client'

import { useEffect, useState } from 'react'
import ProductCard from '@/components/ProductCard'

type Product = {
  id: string
  name: string
  slug: string
  description: string
  price: number
  compareAtPrice: number | null
  images: string[]
  category: string
  unit: string | null
  volume: string | null
  inventory: number
  featured: boolean
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<string[]>([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const params = new URLSearchParams()
    if (selectedCategory !== 'all') params.set('category', selectedCategory)
    if (search) params.set('search', search)

    setLoading(true)
    fetch(`/api/products?${params}`)
      .then(r => r.json())
      .then(data => {
        setProducts(data.products ?? [])
        if (data.categories) setCategories(data.categories)
      })
      .finally(() => setLoading(false))
  }, [selectedCategory, search])

  const featured = products.filter(p => p.featured)
  const nonFeatured = products.filter(p => !p.featured)
  const isFiltered = selectedCategory !== 'all' || !!search

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Hero */}
      <div className="bg-gradient-to-br from-green-600 to-green-800 rounded-3xl px-8 py-12 mb-10 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 pointer-events-none select-none">
          <span className="absolute top-4 right-8 text-8xl">🧴</span>
          <span className="absolute bottom-4 right-32 text-6xl">🧹</span>
          <span className="absolute top-8 right-48 text-5xl">✨</span>
        </div>
        <div className="relative max-w-xl">
          <p className="text-green-200 text-sm font-medium uppercase tracking-widest mb-2">Trusted by our team</p>
          <h1 className="text-4xl font-bold mb-3 leading-tight">Professional Cleaning Supplies</h1>
          <p className="text-green-100 text-base leading-relaxed">
            The same products our team uses every day — now available for you to order directly.
          </p>
        </div>
      </div>

      {/* Search & Filters */}
      <div id="categories" className="flex flex-col sm:flex-row gap-3 mb-8">
        <div className="relative flex-1 max-w-sm">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-green-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-green-300'
            }`}
          >
            All
          </button>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                selectedCategory === cat
                  ? 'bg-green-600 text-white'
                  : 'bg-white border border-gray-200 text-gray-600 hover:border-green-300'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden animate-pulse">
              <div className="aspect-square bg-gray-100" />
              <div className="p-4 space-y-2">
                <div className="h-3 bg-gray-100 rounded w-2/3" />
                <div className="h-4 bg-gray-100 rounded w-full" />
                <div className="h-3 bg-gray-100 rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🔍</div>
          <p className="text-gray-500">No products found.</p>
          <button
            onClick={() => { setSearch(''); setSelectedCategory('all') }}
            className="mt-3 text-green-600 text-sm hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : isFiltered ? (
        <>
          <div className="mb-4 text-sm text-gray-500">{products.length} product{products.length !== 1 ? 's' : ''} found</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      ) : (
        <>
          {featured.length > 0 && (
            <div className="mb-10">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Featured Products</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {featured.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            </div>
          )}
          {nonFeatured.length > 0 && (
            <>
              {featured.length > 0 && <h2 className="text-lg font-semibold text-gray-900 mb-4">All Products</h2>}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {nonFeatured.map(p => <ProductCard key={p.id} product={p} />)}
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
