import { Heart, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import { Product } from '../types'

type Props = {
  items: Product[]
  favorites: number[]
  onToggle: (id:number)=>void
  onOpen: (p: Product)=>void
  onAdd: (p: Product)=>void
}

export default function Wishlist({ items, favorites, onToggle, onOpen, onAdd }: Props) {
  return (
    <div className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-white font-semibold text-lg tracking-wide">Your Saved Gear</h2>
          <span className="text-[11px] text-gray-500 uppercase tracking-wider">Wishlist</span>
        </div>
        <div className="text-[11px] text-gray-500 flex items-center gap-1">
          <Heart className="w-4 h-4 text-pink-500" /><span>{items.length} saved</span>
        </div>
      </div>
      {items.length===0 ? (
        <div className="text-gray-600 text-sm italic">Nothing here yet. Tap the heart ♥ on any product to track it.</div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-4">
          {items.map(prod => (
            <motion.div whileHover={{ scale: 1.03 }} key={prod.id}
              className="min-w-[240px] bg-gray-900/80 rounded-xl border border-lime-400/20 p-4 shadow-[0_0_30px_rgba(180,255,57,0.15)] flex-shrink-0">
              <div className="relative w-full h-32 rounded-lg overflow-hidden mb-3">
                <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                <button onClick={() => onToggle(prod.id)}
                  className="absolute top-2 right-2 bg-black/70 rounded-full p-2 border border-pink-500/40" aria-label="Toggle wishlist">
                  <Heart className={`w-4 h-4 ${favorites.includes(prod.id) ? 'fill-pink-500 text-pink-500' : 'text-gray-500'}`} />
                </button>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div className="text-sm">
                  <div className="font-semibold text-white leading-tight">{prod.name}</div>
                  <div className="text-[11px] text-gray-500">{prod.category}</div>
                </div>
                <div className="text-lime-400 font-bold text-sm">${prod.price.toFixed(2)}</div>
              </div>
              <div className="flex items-center gap-1 mt-2 text-[10px] text-gray-400">
                {[...Array(prod.rating)].map((_, i) => (<Star key={i} className="w-3 h-3 text-yellow-400 fill-yellow-400" />))}
                <span className="text-gray-500 ml-1">{prod.soldCount} sold</span>
              </div>
              <div className="mt-4 flex gap-2">
                <button onClick={() => onOpen(prod)}
                  className="flex-1 text-[11px] bg-black/50 border border-lime-400/30 text-lime-400 rounded-lg py-2 font-semibold hover:bg-black/80">View</button>
                <button onClick={() => onAdd(prod)}
                  className="flex-1 text-[11px] bg-lime-400 text-black rounded-lg py-2 font-semibold hover:bg-lime-300">Add</button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  )
}
