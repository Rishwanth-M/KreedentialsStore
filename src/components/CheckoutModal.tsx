// src/components/CheckoutModal.tsx
import { useEffect, useMemo, useState } from "react";
import { X, MapPin, ChevronDown, CheckCircle } from "lucide-react";
import {
  Address,
  getDefaultAddress,
  loadAddresses,
  setDefaultAddress,
  clearCart,   // <-- from ../lib/userData
  saveOrder,   // <-- from ../lib/userData
} from "../lib/userData";

type CartItem = {
  productId: number;
  qty: number;
  size?: string | null;
  customizations?: Record<string, string>;   // 🔥 Add this line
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
  uid?: string | null;
  items: CartItem[];
  subtotal: number;
  setToast?: (msg: string) => void;
  /** Optional: parent can clear local cart (state/localStorage) after success */
  onOrderPlaced?: () => void;
};

export default function CheckoutModal({
  open,
  onClose,
  uid,
  items,
  subtotal,
  setToast,
  onOrderPlaced,
}: Props) {
  const [defaultAddress, setDefaultAddr] = useState<Address | null>(null);
  const [allAddrs, setAllAddrs] = useState<Address[]>([]);
  const [changeOpen, setChangeOpen] = useState(false);
  const [success, setSuccess] = useState(false);

  // Close by clicking the dim overlay
  const handleOverlayClick = () => onClose();
  // Stop closing when clicking inside the card
  const stop = (e: React.MouseEvent<HTMLDivElement>) => e.stopPropagation();

  // Load addresses when opened
  useEffect(() => {
    const run = async () => {
      if (!open || !uid) return;
      try {
        const [def, list] = await Promise.all([
          getDefaultAddress(uid),
          loadAddresses(uid),
        ]);
        setDefaultAddr(def || null);
        setAllAddrs(list);
      } catch {
        setToast?.("Failed to load addresses.");
      }
    };
    run();
  }, [open, uid, setToast]);

  // Basic example fees & taxes
  const shippingFee = useMemo(() => (subtotal > 2000 ? 0 : 99), [subtotal]);
  const tax = useMemo(() => +(subtotal * 0.05).toFixed(2), [subtotal]); // 5%
  const total = useMemo(
    () => +(subtotal + shippingFee + tax).toFixed(2),
    [subtotal, shippingFee, tax]
  );

  // ETA in 3 working days (simple +3 days)
  const deliveryDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 5);
    return d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }, []);

  const chooseAddress = async (id?: string) => {
    if (!uid || !id) return;
    try {
      await setDefaultAddress(uid, id);
      const list = await loadAddresses(uid);
      const def = list.find((a) => a.id === id) || null;
      setAllAddrs(list);
      setDefaultAddr(def);
      setChangeOpen(false);
      setToast?.("Default address updated.");
    } catch {
      setToast?.("Failed to set default address.");
    }
  };

  // Place order
  const placeOrder = async () => {
    if (!uid || !defaultAddress || items.length === 0) return;
    try {
      const order = {
        createdAt: new Date().toISOString(),
        items,
        subtotal,
        shippingFee,
        tax,
        total,
        address: defaultAddress,
        status: "Pending Payment", // integrate PhonePe later
        deliveryDate,
      };

      await saveOrder(uid, order);
      await clearCart(uid);    // clears Firestore cart

      // let parent clear local cart state/localStorage too
      onOrderPlaced?.();

      setSuccess(true);
      setToast?.("Order placed successfully!");

      setTimeout(() => {
        setSuccess(false);
        onClose();
      }, 2000);
    } catch (e) {
      console.error(e);
      setToast?.("Failed to place order.");
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center"
      onClick={handleOverlayClick}
    >
      <div
        className="w-full sm:max-w-3xl bg-gray-950 border border-lime-400/20 rounded-t-2xl sm:rounded-2xl shadow-[0_0_60px_rgba(180,255,57,0.25)] relative overflow-hidden"
        onClick={stop}
      >
        {success && (
          <div className="absolute inset-0 bg-black/80 flex flex-col items-center justify-center text-center z-20">
            <CheckCircle className="w-12 h-12 text-lime-400 mb-3" />
            <div className="text-white font-semibold text-lg">
              Order placed successfully!
            </div>
            <div className="text-gray-400 text-sm mt-1">
              Expected delivery by {deliveryDate}
            </div>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-lime-400/20">
          <div className="text-lime-400 font-bold text-lg">Checkout</div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Shipping */}
          <div>
            <div className="flex items-center justify-between">
              <div className="text-white font-semibold flex items-center gap-2">
                <MapPin className="w-5 h-5 text-lime-400" />
                Shipping Address
              </div>
              {allAddrs.length > 0 && (
                <button
                  onClick={() => setChangeOpen((s) => !s)}
                  className="text-xs bg-black/60 border border-lime-400/30 text-lime-400 px-3 py-1 rounded hover:bg-black/80 flex items-center gap-1"
                >
                  Change
                  <ChevronDown className="w-4 h-4" />
                </button>
              )}
            </div>

            {defaultAddress ? (
              <div className="mt-3 p-4 rounded-xl border border-lime-400/20 bg-gray-900/40 text-sm text-white">
                <div className="font-semibold">{defaultAddress.fullName}</div>
                <div className="text-gray-400">{defaultAddress.phone}</div>
                <div className="text-gray-400">
                  {defaultAddress.line1}
                  {defaultAddress.line2 ? `, ${defaultAddress.line2}` : ""},{" "}
                  {defaultAddress.city}, {defaultAddress.state}{" "}
                  {defaultAddress.postalCode}, {defaultAddress.country}
                </div>
                <div className="mt-2 text-[10px] inline-block px-2 py-[2px] rounded bg-lime-400 text-black font-bold">
                  DEFAULT
                </div>
              </div>
            ) : (
              <div className="mt-3 p-4 rounded-xl border border-red-400/30 bg-gray-900/40 text-sm text-gray-300">
                No default address set. Please add one in Account → Address Book and mark it as default.
              </div>
            )}

            {changeOpen && allAddrs.length > 0 && (
              <div className="mt-3 space-y-2">
                {allAddrs.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => chooseAddress(a.id)}
                    className={`w-full text-left p-3 rounded-lg border ${
                      a.isDefault
                        ? "border-lime-400/60 bg-gray-900/60"
                        : "border-lime-400/20 bg-gray-900/30 hover:bg-gray-900/50"
                    } text-sm text-gray-200`}
                  >
                    <div className="font-semibold text-white">{a.fullName}</div>
                    <div className="text-gray-400">{a.phone}</div>
                    <div className="text-gray-400">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.postalCode}, {a.country}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Summary */}
          <div>
            <div className="text-white font-semibold">Order Summary</div>
            <div className="mt-3 space-y-3 max-h-[40vh] overflow-y-auto pr-1">
              {items.map((it, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-lg border border-lime-400/20 bg-gray-900/40 text-sm"
                >
                  <div className="flex items-start justify-between gap-3">
  <div className="text-white">
    <div className="font-semibold">
      {it.product?.name ?? "Product"}
    </div>

    <div className="text-[11px] text-gray-500">
      Qty: {it.qty}
      {it.size ? ` · Size ${it.size}` : ""} · {it.product?.category}
    </div>

    {/* Customizations */}
    {it.customizations && Object.keys(it.customizations).length > 0 && (
      <div className="mt-1 flex flex-wrap gap-1.5">
        {Object.entries(it.customizations).map(([piece, value]) => (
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
        ))}
      </div>
    )}
  </div>

  <div className="text-lime-400 font-bold">
    ₹{(it.product?.price ?? 0).toFixed(2)}
  </div>
</div>

                  <div className="text-[11px] text-gray-400 mt-1">
                    Line total: ₹{it.lineTotal.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 border-t border-lime-400/20 pt-3 text-sm">
              <div className="flex justify-between text-gray-400">
                <span>Subtotal</span>
                <span className="text-white font-semibold">₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400 mt-1">
                <span>Shipping</span>
                <span className="text-white font-semibold">₹{shippingFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-400 mt-1">
                <span>Tax (5%)</span>
                <span className="text-white font-semibold">₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-300 mt-3 text-base">
                <span>Total</span>
                <span className="text-lime-400 font-extrabold">₹{total.toFixed(2)}</span>
              </div>

              <div className="mt-2 text-xs text-gray-400 italic">
                Expected delivery by {deliveryDate}
              </div>
            </div>

            <div className="mt-4 flex gap-3">
              <button
                onClick={onClose}
                className="flex-1 bg-black/60 border border-lime-400/30 text-lime-400 font-semibold py-3 rounded-lg text-sm hover:bg-black/80"
              >
                Close
              </button>
              <button
                disabled={!defaultAddress || items.length === 0}
                className="flex-1 bg-lime-400 text-black font-semibold py-3 rounded-lg text-sm hover:bg-lime-300 disabled:opacity-50"
                onClick={placeOrder}
              >
                Place Order
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
