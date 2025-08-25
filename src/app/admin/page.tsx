'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { supabase, perfumeData } from '@/lib/supabase'
import { Sale, Stock } from '@/types'
import Link from 'next/link'
import { ArrowLeft, Package, TrendingUp, Users, IndianRupee, Trash2, RefreshCcw, CheckCircle2, AlertTriangle } from 'lucide-react'

export default function AdminPage() {
  const [sales, setSales] = useState<Sale[]>([])
  const [stocks, setStocks] = useState<Stock[]>([])
  const [editedStocks, setEditedStocks] = useState<{ [id: string]: number }>({})
  const [loading, setLoading] = useState(true)
  const [savingAll, setSavingAll] = useState(false)
  const [deleting, setDeleting] = useState('')

  useEffect(() => {
    fetchSales()
    fetchStocks()
  }, [])

  const fetchSales = async () => {
    const { data } = await supabase.from('sales').select('*').order('created_at', { ascending: false })
    setSales(data || [])
  }
  const fetchStocks = async () => {
    const { data } = await supabase.from('stocks').select('*')
    if (!data || data.length === 0) {
      const initialStocks = perfumeData.map(perfume => ({
        perfume_name: perfume.name,
        quantity: 0
      }))
      const { data: newData } = await supabase.from('stocks').insert(initialStocks).select()
      setStocks(newData || [])
    } else setStocks(data)
    setLoading(false)
  }
  const updateStock = async (id: string, newQuantity: number) => {
    await supabase.from('stocks').update({ quantity: newQuantity }).eq('id', id)
    setStocks(prev => prev.map(stock => stock.id === id ? { ...stock, quantity: newQuantity } : stock))
  }
  const handleEditStock = (id: string, val: number) => { setEditedStocks(prev => ({ ...prev, [id]: val })) }
  const handleSaveAll = async () => {
    setSavingAll(true)
    const updates = Object.keys(editedStocks)
      .map(id => supabase.from('stocks').update({ quantity: editedStocks[id] }).eq('id', id))
    await Promise.all(updates)
    fetchStocks()
    setEditedStocks({})
    setSavingAll(false)
  }

  const handleDeleteSale = async (saleId: string, perfumes: string[]) => {
    setDeleting(saleId)
    for (const item of perfumes) {
      const [name, qty] = item.split(' x')
      const inc = parseInt(qty)
      const stock = stocks.find(s => s.perfume_name === name)
      if (stock)
        await supabase.from('stocks').update({ quantity: stock.quantity + inc }).eq('id', stock.id)
    }
    await supabase.from('sales').delete().eq('id', saleId)
    fetchSales(); fetchStocks();
    setDeleting('')
  }

  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total_amount), 0)
  const totalDiscounts = sales.reduce((sum, sale) => sum + Number(sale.discount_amount), 0)
  const revenueWithoutDiscount = sales.reduce((sum, sale) => sum + Number(sale.subtotal), 0)

  if (loading) return (
    <div className="min-h-screen bg-black flex items-center justify-center">
      <div className="text-[#dbaf70]">Loading...</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-black">
      <header className="border-b border-[#dbaf70] bg-black/90 backdrop-blur-sm sticky top-0 z-50 shadow">
        <div className="container mx-auto px-4 py-4 flex flex-wrap items-center gap-4 justify-between">
          <div className="flex items-center gap-3">
            <Link href="/">
              <Button variant="outline" size="sm" className="border-[#dbaf70] text-[#dbaf70] hover:bg-[#dbaf70] hover:text-black group transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Home
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={() => { setLoading(true); fetchSales(); fetchStocks(); }}>
              <RefreshCcw className="w-4 h-4 mr-2" /> Refresh
            </Button>
          </div>
          <h1 className="text-2xl md:text-3xl font-black tracking-wider text-[#dbaf70]">Admin Dashboard</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8 space-y-12">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          <StatCard icon={<IndianRupee className="w-6 h-6 text-white" />} label="Total Revenue" value={totalRevenue} color="[#dbaf70]" />
          <StatCard icon={<TrendingUp className="w-6 h-6 text-white" />} label="w/o Discount" value={revenueWithoutDiscount} color="white" />
          <StatCard icon={<Package className="w-6 h-6 text-red-400" />} label="Discounts" value={totalDiscounts} color="red-400" />
          <StatCard icon={<Users className="w-6 h-6 text-white" />} label="Total Sales" value={sales.length} color="[#dbaf70]" />
        </div>
        {/* Stocks and Sales */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          {/* Stock */}
          <Card className="bg-gradient-to-tr from-black via-gray-900 to-[#1a1307] border-[#dbaf70] shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between w-full">
                <CardTitle className="text-[#dbaf70] text-xl font-bold">Stock Management</CardTitle>
                {Object.keys(editedStocks).length > 0 &&
                  <Button
                    className="flex items-center gap-2 bg-[#dbaf70] text-black text-xs px-3 py-1 rounded hover:bg-[#be9654] transition"
                    onClick={handleSaveAll}
                    disabled={savingAll}
                  >
                    <CheckCircle2 className="w-4 h-4" /> {savingAll ? "Saving..." : "Save All"}
                  </Button>
                }
              </div>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-[#dbaf70]/30 max-h-96 my-2 overflow-y-auto">
                {stocks.map(stock => (
                  <div key={stock.id} className="flex items-center py-3 gap-2">
                    <span className="text-white font-bold w-32">{stock.perfume_name}</span>
                    <Input
                      type="number"
                      value={editedStocks[stock.id] !== undefined ? editedStocks[stock.id] : stock.quantity}
                      onChange={e => handleEditStock(stock.id, parseInt(e.target.value) || 0)}
                      min={0}
                      className="w-16 bg-[#14110d] border-[#dbaf70] text-white"
                    />
                    <Button
                      size="sm"
                      className="bg-[#dbaf70] hover:bg-[#be9654] text-black px-3 py-1 text-xs"
                      onClick={() => {
                        updateStock(stock.id, editedStocks[stock.id] !== undefined ? editedStocks[stock.id] : stock.quantity)
                        setEditedStocks(es => {
                          const copy = { ...es }; delete copy[stock.id]; return copy
                        })
                      }}
                    >
                      Save
                    </Button>
                    {stock.quantity <= 2 &&
                      <span className="ml-2 px-2 py-0.5 rounded text-xs bg-red-600/80 text-white flex items-center gap-1 animate-pulse">
                        <AlertTriangle className="w-3 h-3" /> Low stock
                      </span>
                    }
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
          {/* Sales */}
          <Card className="bg-gradient-to-br from-black via-gray-900 to-[#23201a] border-[#dbaf70] shadow-lg">
            <CardHeader>
              <CardTitle className="text-[#dbaf70] text-xl font-bold">Recent Sales</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="max-h-96 overflow-y-auto divide-y divide-[#dbaf70]/20">
                {sales.length === 0 && <p className="text-gray-400 text-center py-8">No sales yet</p>}
                {sales.map((sale) => (
                  <div key={sale.id} className="flex flex-col md:flex-row md:items-center gap-3 py-4 justify-between">
                    <div className="flex flex-col space-y-1">
                      <span className="text-lg font-bold text-[#dbaf70]">{sale.customer_name}</span>
                      <span className="text-xs text-gray-400">
                        {new Date(sale.created_at!).toLocaleDateString('en-IN', {
                          day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
                        })}
                      </span>
                      <span className="text-xs text-gray-400">Items: <strong className="text-white">{sale.quantity}</strong>
                        {" "}· {sale.perfumes.join(", ")}</span>
                    </div>
                    <div className="flex flex-col items-end space-y-1 md:space-y-0 md:flex-row md:items-center md:gap-4">
                      <span className="text-xl font-bold text-[#dbaf70]">₹{Number(sale.total_amount).toFixed(2)}</span>
                      {sale.discount_percentage > 0 && (
                        <span className="text-xs text-red-400 bg-red-950 rounded px-2 py-0.5">-{sale.discount_percentage}%</span>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        className="text-red-400 hover:bg-red-900 transition ml-2"
                        onClick={() => handleDeleteSale(sale.id!, sale.perfumes)}
                        disabled={deleting === sale.id}
                        title="Delete Sale"
                      >
                        {deleting === sale.id ? <RefreshCcw className="animate-spin w-4 h-4"/> : <Trash2 className="w-4 h-4" />}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}

// Small stat card helper
function StatCard({ icon, label, value, color }:{ icon: React.ReactNode, label: string, value: number, color: string }) {
  return (
    <Card className={`bg-black/90 border-${color} shadow`}>
      <CardContent className="flex items-center justify-between p-6">
        <div className={`p-2 rounded-full border-2 border-${color} bg-black mr-4`}>{icon}</div>
        <div>
          <div className={`text-base text-gray-400`}>{label}</div>
          <div className={`text-3xl font-extrabold text-${color}`}>{value}</div>
        </div>
      </CardContent>
    </Card>
  )
}
