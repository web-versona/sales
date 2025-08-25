'use client'

import { useState } from "react"
import PerfumeCard from "@/components/PerfumeCard"
import SaleCard from "@/components/SaleCard"
import { perfumeData } from "@/lib/supabase"
import { Perfume } from "@/types"

export default function HomePage() {
  const [cartItems, setCartItems] = useState<{ perfume: Perfume; quantity: number }[]>([])

  const addToCart = (perfume: Perfume) => {
    setCartItems(prev => {
      const existing = prev.find(item => item.perfume.id === perfume.id)
      if (existing) {
        return prev.map(item =>
          item.perfume.id === perfume.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        )
      } else {
        return [...prev, { perfume, quantity: 1 }]
      }
    })
  }

  const updateQuantity = (perfumeId: string, newQuantity: number) => {
    if (newQuantity === 0) {
      removeFromCart(perfumeId)
    } else {
      setCartItems(prev =>
        prev.map(item =>
          item.perfume.id === perfumeId
            ? { ...item, quantity: newQuantity }
            : item
        )
      )
    }
  }

  const removeFromCart = (perfumeId: string) => {
    setCartItems(prev => prev.filter(item => item.perfume.id !== perfumeId))
  }

  const clearCart = () => setCartItems([])

  return (
    <div className="min-h-screen bg-black text-white font-sans">
      <header className="border-b border-[#dbaf70] bg-black/85 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-[#dbaf70]">VERSONA</h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <section className="lg:col-span-3">
            <h2 className="text-xl font-semibold text-[#dbaf70] mb-4">Solid Perfumes Collection</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
              {perfumeData.map((perfume) => (
                <PerfumeCard
                  key={perfume.id}
                  perfume={perfume}
                  onAdd={addToCart}
                  inCartCount={cartItems.find(ci => ci.perfume.id === perfume.id)?.quantity ?? 0}
                />
              ))}
            </div>
          </section>
          <aside className="lg:col-span-1">
            <SaleCard
              cartItems={cartItems}
              onUpdateQuantity={updateQuantity}
              onRemoveItem={removeFromCart}
              onClearCart={clearCart}
            />
          </aside>
        </div>
      </main>
    </div>
  )
}
