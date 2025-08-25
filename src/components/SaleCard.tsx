'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react"
import { Perfume, Sale } from "@/types"
import { supabase } from "@/lib/supabase"

interface SaleCardProps {
  cartItems: { perfume: Perfume; quantity: number }[]
  onUpdateQuantity: (perfumeId: string, newQuantity: number) => void
  onRemoveItem: (perfumeId: string) => void
  onClearCart: () => void
}

export default function SaleCard({ cartItems, onUpdateQuantity, onRemoveItem, onClearCart }: SaleCardProps) {
  const [customerName, setCustomerName] = useState('')
  const [discountPercentage, setDiscountPercentage] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)

  const totalQuantity = cartItems.reduce((sum, item) => sum + item.quantity, 0)

  // Pricing logic
  function getSubtotal(qty: number): number {
    if (qty === 1) return 275
    if (qty === 2) return 500
    if (qty >= 3) return Math.round(((qty * 700) / 3) * 100) / 100
    return 0
  }
  function getUnitPrice(qty: number): number {
    if (qty === 1) return 275
    if (qty === 2) return 250
    if (qty >= 3) return Math.round((700/3) * 100) / 100
    return 0
  }

  const subtotal = getSubtotal(totalQuantity)
  const discountAmount = (subtotal * discountPercentage) / 100
  const total = subtotal - discountAmount

  const showToast = (message: string, type: 'success' | 'error') => {
    const toast = document.createElement('div')
    toast.className = `fixed bottom-4 right-4 p-4 rounded-lg text-white z-50 ${
      type === 'success' ? 'bg-green-600' : 'bg-red-600'
    }`
    toast.textContent = message
    document.body.appendChild(toast)
    setTimeout(() => { document.body.removeChild(toast) }, 3000)
  }

  const handleProcessSale = async () => {
    if (!customerName.trim()) {
      showToast('Please enter customer name', 'error')
      return
    }
    if (cartItems.length === 0) {
      showToast('Cart is empty', 'error')
      return
    }
    setIsProcessing(true)
    try {
      const saleData: Sale = {
        customer_name: customerName.trim(),
        perfumes: cartItems.map(item => `${item.perfume.name} x${item.quantity}`),
        quantity: totalQuantity,
        subtotal,
        discount_percentage: discountPercentage,
        discount_amount: discountAmount,
        total_amount: total,
      }
      const { error } = await supabase.from('sales').insert([saleData])
      if (error) throw error

      // Update stocks in parallel (optional, keep if you want inventory)
      await Promise.all(cartItems.map(async (item) => {
        const { data: stocks } = await supabase.from('stocks').select('*').eq('perfume_name', item.perfume.name)
        if (stocks && stocks.length) {
          await supabase.from('stocks').update({ quantity: stocks[0].quantity - item.quantity }).eq('id', stocks[0].id)
        }
      }))

      showToast('Sale processed and stock updated!', 'success')
      setCustomerName(''); setDiscountPercentage(0); onClearCart()
    } catch (error) {
      console.error('Error processing sale:', error)
      showToast('Failed to process sale', 'error')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <Card className="bg-black border-[#dbaf70] sticky top-4">
      <CardHeader>
        <CardTitle className="text-[#dbaf70] flex items-center gap-2">
          <ShoppingCart className="w-5 h-5" />
          Sale Calculator
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {cartItems.length > 0 ? (
          <>
            <div className="space-y-3 max-h-40 overflow-y-auto">
              {cartItems.map((item) => (
                <div key={item.perfume.id} className="flex items-center justify-between bg-gray-900 p-2 rounded">
                  <div className="flex-1 min-w-0">
                    <p className="text-white text-sm font-medium truncate">{item.perfume.name}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 border-[#dbaf70] text-[#dbaf70] hover:bg-[#dbaf70] hover:text-black"
                      onClick={() => onUpdateQuantity(item.perfume.id, Math.max(0, item.quantity - 1))}
                    >
                      <Minus className="w-3 h-3" />
                    </Button>
                    <span className="text-white w-6 text-center text-sm">{item.quantity}</span>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 border-[#dbaf70] text-[#dbaf70] hover:bg-[#dbaf70] hover:text-black"
                      onClick={() => onUpdateQuantity(item.perfume.id, item.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-6 w-6 p-0 border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                      onClick={() => onRemoveItem(item.perfume.id)}
                    >
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t border-[#dbaf70] pt-3 space-y-3">
              <div className="space-y-2">
                <p className="text-white text-sm">
                  Total Items: <span className="text-[#dbaf70] font-semibold">{totalQuantity}</span>
                </p>
                <p className="text-white text-sm">
                  Subtotal: <span className="text-[#dbaf70] font-semibold">₹{subtotal}</span>
                </p>
                {totalQuantity > 0 && (
                  <p className="text-white text-xs opacity-80">
                    Unit Price: <span className="text-[#dbaf70] font-semibold">₹{getUnitPrice(totalQuantity)}</span>
                  </p>
                )}
              </div>
              <Input
                placeholder="Customer Name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="bg-gray-900 border-[#dbaf70] text-white placeholder:text-gray-400 focus:border-[#dbaf70]"
              />
              <Select value={discountPercentage.toString()} onValueChange={(value) => setDiscountPercentage(Number(value))}>
                <SelectTrigger className="bg-gray-900 border-[#dbaf70] text-white focus:border-[#dbaf70]">
                  <SelectValue placeholder="Select discount" />
                </SelectTrigger>
                <SelectContent className="bg-gray-900 border-[#dbaf70]">
                  <SelectItem value="0" className="text-white hover:bg-gray-800">No Discount</SelectItem>
                  <SelectItem value="5" className="text-white hover:bg-gray-800">5% Discount</SelectItem>
                  <SelectItem value="10" className="text-white hover:bg-gray-800">10% Discount</SelectItem>
                  <SelectItem value="12" className="text-white hover:bg-gray-800">12% Discount</SelectItem>
                  <SelectItem value="15" className="text-white hover:bg-gray-800">15% Discount</SelectItem>
                </SelectContent>
              </Select>
              {discountPercentage > 0 && (
                <p className="text-red-400 text-sm">
                  Discount: -₹{discountAmount.toFixed(2)}
                </p>
              )}
              <div className="border-t border-[#dbaf70] pt-2">
                <p className="text-[#dbaf70] text-lg font-bold">
                  Total: ₹{total.toFixed(2)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleProcessSale}
                  disabled={isProcessing}
                  className="flex-1 bg-[#dbaf70] hover:bg-[#c49c5f] text-black font-semibold"
                >
                  {isProcessing ? 'Processing...' : 'Process Sale'}
                </Button>
                <Button
                  onClick={onClearCart}
                  variant="outline"
                  className="border-red-500 text-red-500 hover:bg-red-500 hover:text-white"
                >
                  Clear
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <ShoppingCart className="w-12 h-12 text-gray-600 mx-auto mb-2" />
            <p className="text-gray-400">Your cart is empty</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
