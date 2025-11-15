import { memo } from "react";
import { Heart, Star, Eye, Truck, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";
import { Product } from "../types";

type Props = {
  p: Product;
  isFav: boolean;
  onToggleFav: (id: number) => void;
  onOpen: (p: Product) => void;
  onAdd: (
    p: Product,
    qty?: number,
    size?: string | null,
    customizations?: Record<string, string>
  ) => void;
  getDeliveryDate: (eta: number) => string;
};

function Card({ p, isFav, onToggleFav, onOpen, onAdd, getDeliveryDate }: Props){
  // 🎨 MAP COLOR → HEX
  const getColorHex = (name?: string) => {
    if (!name) return "transparent";
    const cleaned = name.trim().toLowerCase();

    const map: Record<string, string> = {
  // --- Core Product Colors (from your combo sets) ---
  "navy blue": "#1A2A6C",
  "white": "#FFFFFF",
  "black": "#000000",
  "red": "#D11A2A",
  "neon yellow": "#F4FF33",
  "grey": "#9E9E9E",
  "yellow": "#FFD400",

  // --- Unisex Melange Shades ---
  "melange blue": "#4A6FA5",
  "melange orange": "#FF8C42",

  // --- Pre-existing colors (kept for compatibility) ---
  "neon green": "#B4FF39",
  "crimson red": "#DC143C",
  "deep blue": "#0033A0",
  "solar yellow": "#FFD300",
  "midnight black": "#0B0B0B",
  "vortex red": "#FF3131",
  "aqua blue": "#00FFFF",
  "charcoal gray": "#3A3A3A",
  "flare orange": "#FF6A00",
  "pure white": "#FFFFFF", // duplicate allowed (safe fallback)

  // --- Special option ---
  "customisation": "#AAAAAA"
};

return map[cleaned] || "#AAA";
};

  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      className="bg-gray-900/80 border border-lime-400/20 rounded-2xl overflow-hidden shadow-[0_0_40px_rgba(180,255,57,0.15)] flex flex-col"
    >
      {/* IMAGE */}
      <div className="relative">
        <img
          loading="lazy"
          src={p.image}
          alt={p.name}
          className="w-full h-56 object-cover transition-transform duration-500 hover:scale-110"
        />

        {/* BADGES */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {p.badges.map((b, idx) => (
            <div
              key={idx}
              className="text-[10px] px-2 py-[3px] rounded bg-black/80 border border-lime-400/30 text-lime-400 font-bold shadow-[0_0_10px_rgba(180,255,57,0.6)]"
            >
              {b}
            </div>
          ))}
        </div>

        {/* WISHLIST */}
        <button
          onClick={() => onToggleFav(p.id)}
          className="absolute top-3 right-3 bg-black/70 p-2 rounded-lg border border-pink-500/40 hover:bg-black/90"
        >
          <Heart
            className={`w-4 h-4 ${
              isFav ? "fill-pink-500 text-pink-500" : "text-gray-400"
            }`}
          />
        </button>

        {/* OUT OF STOCK */}
        {!p.inStock && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-red-400 text-xs font-bold uppercase tracking-widest">
            OUT OF STOCK
          </div>
        )}
      </div>

      {/* CONTENT */}
      <div className="p-5 flex-1 flex flex-col">
        {/* TOP SECTION */}
        <div className="flex justify-between items-start gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-white font-semibold text-base truncate">
              {p.name}
            </div>
            <div className="text-[11px] text-gray-500">{p.category}</div>

            {/* COLOR SWATCH */}
            <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
              <span>Color:</span>
              <span
                className="inline-block w-4 h-4 rounded-full border border-gray-600 shadow-sm"
                style={{ backgroundColor: getColorHex(p.color) }}
                title={p.color}
              ></span>
            </div>

            {/* COMBO INCLUDES */}
            {p.comboIncludes && p.comboIncludes.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.comboIncludes.map((item, i) => (
                  <span
                    key={i}
                    className="px-2 py-[3px] rounded-full bg-black/40 text-[10px] 
                               border border-lime-400/20 text-gray-300"
                  >
                    {item}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* PRICE */}
          <div className="text-lime-400 text-xl font-bold shrink-0">
            ₹{Number(p.price).toFixed(2)}
          </div>
        </div>

        {/* RATING */}
        <div className="mt-2 flex items-center gap-2 text-[11px] text-gray-400 flex-wrap">
          <div className="flex items-center gap-1">
            {[...Array(Math.round(p.rating || 0))].map((_, i) => (
              <Star
                key={i}
                className="w-3 h-3 text-yellow-400 fill-yellow-400"
              />
            ))}
          </div>
          <div className="text-gray-500">{p.soldCount} sold</div>
          <div className="flex items-center gap-1">
            <Eye className="w-3 h-3 text-gray-500" />
            <span>{p.views} views</span>
          </div>
        </div>

        {/* DELIVERY */}
        <div className="mt-4 flex flex-col gap-2 text-[11px] text-gray-400">
          <div className="flex items-center gap-2">
            <Truck className="w-4 h-4 text-lime-400" />
            <span>
              Est. delivery{" "}
              <span className="text-lime-400 font-semibold">
                {getDeliveryDate(p.etaDays)}
              </span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-lime-400" />
            <span>Protected checkout</span>
          </div>
        </div>

        {/* ACTION BUTTON */}
        <div className="mt-5">
          <button
            onClick={() => onOpen(p)}
            className="w-full bg-black/50 border border-lime-400/30 
                       text-lime-400 rounded-lg py-2 text-sm font-semibold 
                       hover:bg-black/80 hover:text-lime-300"
          >
            View Details
          </button>
        </div>
      </div>
    </motion.div>
  );
}

export default memo(Card);
