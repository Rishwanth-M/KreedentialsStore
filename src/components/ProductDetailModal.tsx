import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  Star,
  Eye,
  Clock,
  Truck,
  ShieldCheck,
  CheckCircle,
  Minus,
  Plus,
  Crown,
  SlidersHorizontal,
} from "lucide-react";
import React from "react";
import { Product } from "../types";

type Props = {
  product: Product | null;
  onClose: () => void;
  onAdd: (
    p: Product,
    qty: number,
    size?: string | null,
    customizations?: Record<string, string>   // 🔥 add this
  ) => void;
  getDeliveryDate: (eta: number) => string;
};

export default function ProductDetailModal({
  product,
  onClose,
  onAdd,
  getDeliveryDate,
}: Props) {
  const [activeImageIndex, setActiveImageIndex] = React.useState(0);
  const [selectedSize, setSelectedSize] = React.useState<string | null>(
    product?.sizes && product.sizes.length > 0 ? product.sizes[0] : null
  );
  const [detailQty, setDetailQty] = React.useState(1);

  // 🔹 selected variant per piece (ST-hirt → "Navy Blue", Cap → "Black", etc.)
  const [selectedVariants, setSelectedVariants] = React.useState<
    Record<string, string>
  >({});

  // convenience
  const comboOptions: Record<string, string[]> = (product as any)?.comboOptions ?? {};
  const comboKeys = Object.keys(comboOptions).filter(
    (key) => Array.isArray(comboOptions[key]) && comboOptions[key].length > 0
  );
  const hasCustomisation = comboKeys.length > 0;

  React.useEffect(() => {
    if (product) {
      setActiveImageIndex(0);
      setDetailQty(1);
      setSelectedSize(
        product.sizes && product.sizes.length > 0 ? product.sizes[0] : null
      );

      // set default variant selections: first option of each group
      const initial: Record<string, string> = {};
      if (comboOptions) {
        Object.entries(comboOptions).forEach(([piece, options]) => {
          if (Array.isArray(options) && options.length > 0) {
            initial[piece] = options[0];
          }
        });
      }
      setSelectedVariants(initial);
    }
  }, [product]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!product) return null;

  // helper for selected variants summary
  const variantSummary =
    hasCustomisation && Object.keys(selectedVariants).length > 0
      ? Object.entries(selectedVariants)
          .map(([piece, value]) => `${piece}: ${value}`)
          .join(" · ")
      : null;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          key={product.id}
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="fixed bottom-0 left-0 right-0 max-h-[90vh] bg-black/95 border-t border-lime-400/30 rounded-t-2xl shadow-[0_0_60px_rgba(180,255,57,0.4)] z-[70] p-4 md:p-6 overflow-y-auto"
        >
          {/* HEADER */}
          <div className="flex flex-col gap-3 mb-5 w-full">
            {/* Title row + Close button */}
            <div className="flex items-start justify-between gap-2 w-full">
              <div className="flex-1 min-w-0 flex flex-col gap-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg md:text-2xl font-bold text-white leading-tight break-words">
                    {product.name}
                  </h2>

                  {/* Category chip */}
                  <span className="text-[10px] px-2 py-[2px] rounded-full bg-gray-800/80 border border-gray-600 text-gray-200 uppercase tracking-wide whitespace-nowrap">
                    {product.category}
                  </span>
                </div>

                {/* badges */}
                {product.badges && product.badges.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    {product.badges.map((b, i) => (
                      <div
                        key={i}
                        className="text-[9px] px-2 py-[2px] rounded-full bg-black/80 border border-lime-400/30 text-lime-400 font-bold leading-none shadow-[0_0_10px_rgba(180,255,57,0.6)] uppercase tracking-wide"
                      >
                        {b}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Close button always visible */}
              <button
                onClick={onClose}
                aria-label="Close product detail"
                className="shrink-0 text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-gray-400">
              <div className="flex items-center gap-1">
                {[...Array(product.rating)].map((_, i) => (
                  <Star
                    key={i}
                    className="w-3 h-3 text-yellow-400 fill-yellow-400"
                  />
                ))}
                <div className="flex items-center gap-1 text-gray-400">
                <Eye className="w-3 h-3 text-gray-500" />
                <span>{product.views} views</span>
              </div>
                <span className="text-gray-500 ml-1">
                  {product.soldCount} sold
                </span>
              </div>
              <div className="flex items-center gap-1 text-lime-400">
                <Clock className="w-3 h-3 text-lime-400" />
                <span>
                  Arrives by{" "}
                  <span className="text-lime-400 font-semibold">
                    {getDeliveryDate(product.etaDays)}
                  </span>
                </span>
              </div>
            </div>

            {hasCustomisation && Object.keys(selectedVariants).length > 0 && (
  <div className="mt-2 flex flex-col gap-1">
    <div className="flex items-center gap-2 text-[11px] text-gray-300">
      <SlidersHorizontal className="w-3 h-3 text-lime-400" />
      <span className="font-semibold">Selected</span>
    </div>

    {/* BOXES LIST */}
    <div className="flex flex-wrap gap-2 mt-1">
      {Object.entries(selectedVariants).map(([piece, value]) => (
        <div
          key={piece}
          className="px-2 py-1 bg-black/40 border border-lime-400/30 rounded-lg text-[10px] text-lime-300 leading-tight shadow-[0_0_6px_rgba(180,255,57,0.4)]"
        >
          <span className="font-semibold text-gray-200">{piece}:</span>{" "}
          {value}
        </div>
      ))}
    </div>
  </div>
)}

          </div>

          <div className="flex flex-col lg:flex-row gap-6 w-full max-w-full">
            {/* LEFT: IMAGES */}
            <div className="w-full lg:w-1/2">
              <div className="relative w-full rounded-xl overflow-hidden border border-lime-400/30 bg-black/50 shadow-[0_0_30px_rgba(180,255,57,0.25)]">
                <img
                  src={product.gallery[activeImageIndex] || product.image}
                  alt={product.name}
                  className="w-full h-[240px] sm:h-[280px] md:h-[320px] lg:h-[360px] object-cover"
                />
              </div>
              <div className="flex gap-3 overflow-x-auto mt-4 pb-2 w-full max-w-full">
                {product.gallery.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`min-w-[68px] h-[68px] rounded-lg overflow-hidden border ${
                      idx === activeImageIndex
                        ? "border-lime-400 shadow-[0_0_20px_rgba(180,255,57,0.6)]"
                        : "border-gray-700"
                    }`}
                  >
                    <img
                      src={img}
                      alt={`thumb-${idx}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            </div>

            {/* RIGHT: DETAILS */}
            <div className="flex-1 flex flex-col gap-6 min-w-0">
              {/* PRICE + STOCK + DELIVERY */}
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-baseline gap-3">
                  <div className="text-2xl md:text-3xl font-bold text-lime-400 leading-none">
                    ₹{product.price.toFixed(2)}
                  </div>
                  {product.inStock ? (
                    <div className="text-[10px] flex items-center gap-1 px-2 py-[2px] rounded bg-lime-400/10 text-lime-400 border border-lime-400/30 font-semibold uppercase tracking-wider">
                      <CheckCircle className="w-3 h-3" /> In Stock
                    </div>
                  ) : (
                    <div className="text-[10px] px-2 py-[2px] rounded bg-red-500/10 text-red-400 border border-red-400/30 font-semibold uppercase tracking-wider">
                      Out of Stock
                    </div>
                  )}
                </div>
                <div className="text-[12px] text-gray-400 flex flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Truck className="w-4 h-4 text-lime-400" />
                    <span>
                      Delivery by{" "}
                      <span className="text-lime-400 font-semibold">
                        {getDeliveryDate(product.etaDays)}
                      </span>{" "}
                      · {product.etaDays}-day express
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-lime-400" />
                    <span>Secure checkout & return support</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Crown className="w-4 h-4 text-yellow-300" />
                    <span>Official Kreedentials Performance Supplier.</span>
                  </div>
                </div>
              </div>

              {/* SIZES */}
              {product.sizes && product.sizes.length > 0 && (
                <div className="flex flex-col gap-2">
                  <div className="text-[11px] text-gray-400 uppercase tracking-wider">
                    Select Size
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((s) => (
                      <button
                        key={s}
                        onClick={() => setSelectedSize(s)}
                        className={`px-3 py-2 rounded-lg border text-sm font-semibold ${
                          selectedSize === s
                            ? "bg-lime-400 text-black border-lime-400 shadow-[0_0_15px_rgba(180,255,57,0.6)]"
                            : "bg-black/50 border-lime-400/30 text-gray-300 hover:text-lime-400 hover:bg-black/80"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* CUSTOMISATION (for ALL products that have comboOptions) */}
              {hasCustomisation && (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-400 uppercase tracking-wider">
                      Customisation
                    </span>
                    <SlidersHorizontal className="w-4 h-4 text-lime-400" />
                  </div>
                  <p className="text-[11px] text-gray-500 mb-1">
                    Choose the finish for each piece. If there is only one
                    option, it is already selected for you.
                  </p>

                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {comboKeys.map((piece) => {
                      const options = comboOptions[piece] || [];
                      const selected = selectedVariants[piece];

                      return (
                        <div
                          key={piece}
                          className="border border-lime-400/20 rounded-lg p-2.5 bg-black/40"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[11px] font-semibold text-gray-200 uppercase tracking-wide">
                              {piece}
                            </span>
                            {selected && (
                              <span className="text-[10px] text-lime-300 truncate max-w-[60%] text-right">
                                Selected:{" "}
                                <span className="font-medium">{selected}</span>
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {options.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setSelectedVariants((prev) => ({
                                    ...prev,
                                    [piece]: opt,
                                  }))
                                }
                                className={`px-3 py-1.5 rounded-full border text-[11px] font-medium ${
                                  selected === opt
                                    ? "bg-lime-400 text-black border-lime-400 shadow-[0_0_10px_rgba(180,255,57,0.6)]"
                                    : "bg-black/60 text-gray-200 border-lime-400/40 hover:text-lime-300"
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* QUANTITY */}
              <div className="flex flex-col gap-2">
                <div className="text-[11px] text-gray-400 uppercase tracking-wider">
                  Quantity
                </div>
                <div className="flex items-center gap-4">
                  <button
                    className="bg-black/50 border border-gray-700 rounded-lg p-2 text-white hover:bg-black/80"
                    onClick={() =>
                      setDetailQty((q) => Math.max(1, q - 1))
                    }
                    type="button"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <div className="text-lg font-semibold text-white min-w-[2ch] text-center">
                    {detailQty}
                  </div>
                  <button
                    className="bg-black/50 border border-gray-700 rounded-lg p-2 text-white hover:bg-black/80"
                    onClick={() => setDetailQty((q) => q + 1)}
                    type="button"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* ACTIONS */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
  onClick={() =>
    onAdd(
      product,
      detailQty,
      selectedSize ?? null,
      selectedVariants          // 🔥 must be passed!
    )
  }
  disabled={!product.inStock}
  className="flex-1 bg-lime-400 disabled:bg-gray-600 disabled:text-gray-300 disabled:cursor-not-allowed text-black py-3 rounded-lg font-semibold text-sm hover:bg-lime-300 shadow-[0_0_20px_rgba(180,255,57,0.6)]"
>
  {product.inStock ? "Add to Cart" : "Out of Stock"}
</button>


              </div>

              {/* DESCRIPTION / SPECS */}
              <div className="bg-gray-900/40 border border-lime-400/20 rounded-xl p-4">
                <div className="text-[11px] text-lime-400 uppercase tracking-wider mb-2 font-semibold">
                  Description
                </div>
                <div className="text-sm text-gray-300 leading-relaxed">
                  {product.description}
                </div>
              </div>
              <div className="bg-gray-900/40 border border-lime-400/20 rounded-xl p-4">
                <div className="text-[11px] text-lime-400 uppercase tracking-wider mb-2 font-semibold">
                  Tech / Specs
                </div>
                <ul className="text-sm text-gray-300 leading-relaxed list-disc list-inside">
                  {product.specs.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
