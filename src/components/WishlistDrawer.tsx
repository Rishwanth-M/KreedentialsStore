import { AnimatePresence, motion } from "framer-motion";
import { X, Heart, Star } from "lucide-react";
import { Product } from "../types";

type Props = {
  open: boolean;
  onClose: () => void;
  items: Product[];
  favorites: number[];
  onToggle: (id: number) => void;
  onOpen: (p: Product) => void;
  onAdd: (p: Product) => void;
  isAuthed: boolean;
  lockedMessage?: string;
};

export default function WishlistDrawer({
  open,
  onClose,
  items,
  favorites,
  onToggle,
  onOpen,
  onAdd,
  isAuthed,
  lockedMessage = "Please sign in to add items to your wishlist.",
}: Props) {
  const locked = !isAuthed;

  // Handles View button
  const handleView = (prod: Product) => {
    onClose(); // close wishlist first
    setTimeout(() => {
      onOpen(prod); // open product modal
    }, 250); // wait for drawer to slide out smoothly
  };

 

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="fixed top-0 right-0 h-full w-[90%] max-w-sm bg-black/95 border-l border-lime-400/30 shadow-[0_0_60px_rgba(180,255,57,0.4)] z-[80] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-start justify-between p-6 border-b border-lime-400/20">
            <div>
              <div className="text-lg font-bold text-white flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-400" />
                <span>Wishlist</span>
              </div>
              <div className="text-[11px] text-gray-500 tracking-wider uppercase">
                {items.length} saved
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
              aria-label="Close wishlist"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {locked ? (
              <div className="mt-10 text-center text-gray-400 text-sm">
                {lockedMessage}
              </div>
            ) : items.length === 0 ? (
              <div className="text-center text-gray-600 text-sm italic mt-20">
                Nothing here yet. Tap the heart ♥ on any product to track it.
              </div>
            ) : (
              items.map((prod) => (
                <div
                  key={prod.id}
                  className="flex gap-4 bg-gray-900/40 border border-lime-400/20 rounded-xl p-4"
                >
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-700 flex-shrink-0">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="text-sm font-semibold text-white leading-tight">
                          {prod.name}
                        </div>
                        <div className="text-[11px] text-gray-500 leading-tight">
                          {prod.category}
                        </div>
                        <div className="flex items-center gap-1 mt-1 text-[10px] text-gray-400">
                          {[...Array(prod.rating)].map((_, i) => (
                            <Star
                              key={i}
                              className="w-3 h-3 text-yellow-400 fill-yellow-400"
                            />
                          ))}
                        </div>
                      </div>
                      <div className="text-lime-400 font-bold text-sm">
                        ₹{prod.price.toFixed(2)}
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <button
                        onClick={() => handleView(prod)}
                        className="flex-1 text-[11px] bg-black/50 border border-lime-400/30 text-lime-400 rounded-lg py-2 font-semibold hover:bg-black/80"
                      >
                        View
                      </button>
                      <button
                        onClick={() => onToggle(prod.id)}
                        className="text-[11px] text-pink-400 hover:text-pink-300"
                        aria-label="Remove from wishlist"
                      >
                        Remove ♥
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
