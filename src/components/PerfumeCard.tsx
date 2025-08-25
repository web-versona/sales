'use client'

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, CheckCircle2 } from "lucide-react"
import Image from "next/image"
import { Perfume } from "@/types"
import { useState } from "react"

interface PerfumeCardProps {
  perfume: Perfume,
  onAdd: (perfume: Perfume) => void,
  inCartCount?: number // >=0; passed from your page.tsx for that perfume
}

export default function PerfumeCard({ perfume, onAdd, inCartCount = 0 }: PerfumeCardProps) {
  const [failedImg, setFailedImg] = useState(false)
  const [flash, setFlash] = useState(false)

  // Animation for button when re-added
  const handleAdd = () => {
    setFlash(true)
    setTimeout(() => setFlash(false), 350)
    onAdd(perfume)
  }

  return (
    <Card className="group bg-gradient-to-tl from-black/80 via-gray-900/80 to-[#221b0d] rounded-2xl border-2 border-[#dbaf70] shadow hover:shadow-2xl transition-all duration-300">
      <CardContent className="flex flex-col p-3 pb-4">
        <div className="aspect-[1219/2175] relative mb-2 rounded-xl overflow-hidden bg-gray-900 shadow-inner border border-[#dbaf70]/20">
          {!failedImg ? (
            <Image
              src={perfume.image}
              alt={perfume.name}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
              priority={false}
              onError={() => setFailedImg(true)}
            />
          ) :
            <div className="absolute inset-0 flex items-center justify-center bg-gray-800 text-[#dbaf70] text-base font-bold">
              {perfume.name}
            </div>
          }
        </div>
        <h3 className="font-bold text-[#dbaf70] text-sm md:text-base truncate">
          {perfume.name}
        </h3>
        <p className="text-white font-bold mb-1">₹{perfume.price}</p>
        <Button
          onClick={handleAdd}
          className={`
            w-full flex items-center justify-center gap-1 font-semibold text-sm py-2 rounded-lg
            transition-all duration-200
            ${inCartCount > 0
              ? "bg-green-600 hover:bg-green-700 text-white ring-2 ring-green-400"
              : "bg-[#dbaf70] hover:bg-[#c49c5f] text-black"
            }
            ${flash ? "animate-pulse" : ""}
          `}
          size="sm"
        >
          {inCartCount > 0 ? <CheckCircle2 className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          {inCartCount > 0 ?
            `Added x${inCartCount}` :
            "Add to Cart"
          }
        </Button>
      </CardContent>
    </Card>
  )
}
