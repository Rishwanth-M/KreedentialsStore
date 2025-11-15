import { AnimatePresence, motion } from "framer-motion";
import { X, ShieldCheck, Minus, Plus } from "lucide-react";

type CartItem = {
  productId: number;
  qty: number;
  size?: string | null;
  customizations?: Record<string, string>; // ✅ customisation data
  product?: {
    id: number;
    name: string;
    category: string;
    price: number;
    image: string;
  };
  lineTotal: number;
};

type Props = {
  open: boolean;
  onClose: () => void;
  items: CartItem[];
  total: string;
  onDec: (id: number, size?: string | null) => void;
  onInc: (id: number, size?: string | null) => void;
  onRemove: (id: number, size?: string | null) => void;
  onCheckout: () => void;
  isAuthed: boolean;
  lockedMessage?: string;
};

export default function CartDrawer({
  open,
  onClose,
  items,
  total,
  onDec,
  onInc,
  onRemove,
  onCheckout,
  isAuthed,
  lockedMessage = "Please sign in to add items to your cart.",
}: Props) {
  const locked = !isAuthed;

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
              <div className="text-lg font-bold text-white">Your Cart</div>
              <div className="text-[11px] text-gray-500 tracking-wider uppercase">
                {items.length} item{items.length !== 1 && "s"} · ₹{total}
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
              aria-label="Close cart"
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
                Cart is empty. Go grab something lethal.
              </div>
            ) : (
              items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex gap-4 bg-gray-900/40 border border-lime-400/20 rounded-xl p-4"
                >
                  {/* Image */}
                  <div className="w-20 h-20 rounded-lg overflow-hidden border border-gray-700 flex-shrink-0">
                    {item.product && (
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    )}
                  </div>

                  {/* Right side */}
                  <div className="flex-1 flex flex-col justify-between">
                    {/* Top row: name + price */}
                    <div className="flex items-start justify-between gap-3">
                      {/* Left: name, category, size, customisations */}
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-white leading-tight">
                          {item.product?.name}
                        </div>

                        <div className="text-[11px] text-gray-500 leading-tight">
                          {item.product?.category}
                          {item.size ? ` · ${item.size}` : ""}
                        </div>

                        {/* 🔥 Customisation chips */}
                        {item.customizations &&
                          Object.keys(item.customizations).length > 0 && (
                            <div className="mt-1 flex flex-wrap gap-1.5">
                              {Object.entries(item.customizations).map(
                                ([piece, value]) => (
                                  <div
                                    key={piece}
                                    className="px-2 py-[3px] bg-black/40 border border-lime-400/30 
                                               rounded-lg text-[10px] text-lime-300 leading-tight 
                                               shadow-[0_0_6px_rgba(180,255,57,0.4)]"
                                  >
                                    <span className="font-semibold text-gray-200">
                                      {piece}:
                                    </span>{" "}
                                    {value}
                                  </div>
                                )
                              )}
                            </div>
                          )}
                      </div>

                      {/* Right: unit price */}
                      <div className="text-lime-400 font-bold text-sm shrink-0">
                        ₹{item.product ? item.product.price.toFixed(2) : "0.00"}
                      </div>
                    </div>

                    {/* Quantity + remove */}
                    <div className="mt-3 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <button
                          className="bg-black/50 border border-gray-700 rounded-lg p-2 text-white hover:bg-black/80"
                          onClick={() =>
                            onDec(item.productId, item.size ?? undefined)
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <div className="text-white text-sm font-semibold min-w-[2ch] text-center">
                          {item.qty}
                        </div>
                        <button
                          className="bg-black/50 border border-gray-700 rounded-lg p-2 text-white hover:bg-black/80"
                          onClick={() =>
                            onInc(item.productId, item.size ?? undefined)
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        onClick={() =>
                          onRemove(item.productId, item.size ?? undefined)
                        }
                        className="text-[11px] text-red-400 hover:text-red-300 uppercase tracking-wider"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-lime-400/20 p-6 bg-black/60">
            <div className="flex items-center justify-between text-sm text-gray-400 mb-2">
              <span>Subtotal</span>
              <span className="text-white font-semibold">₹{total}</span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-gray-500 mb-4">
              <ShieldCheck className="w-4 h-4 text-lime-400" />
              <span>Secure checkout · 100% encrypted</span>
            </div>

            <button
              onClick={() => {
                if (locked) return;
                onClose();
                onCheckout();
              }}
              className="w-full bg-lime-400 text-black font-semibold py-3 rounded-lg text-sm hover:bg-lime-300 shadow-[0_0_25px_rgba(180,255,57,0.6)] disabled:opacity-50"
              disabled={locked || items.length === 0}
            >
              {locked ? "Sign in to checkout" : "Proceed to Checkout"}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
