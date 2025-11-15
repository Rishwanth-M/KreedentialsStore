// src/components/OrdersDrawer.tsx
import { AnimatePresence, motion } from "framer-motion";
import { X, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { db } from "../lib/firebase";
import { collection, getDocs, orderBy, query } from "firebase/firestore";

type Props = {
  open: boolean;
  onClose: () => void;
  uid?: string | null;
  setToast?: (msg: string) => void;
};

export default function OrdersDrawer({ open, onClose, uid, setToast }: Props) {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const run = async () => {
      if (!open || !uid) return;
      setLoading(true);
      try {
        const ref = query(
          collection(db, "users", uid, "orders"),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(ref);
        setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      } catch (e) {
        console.error(e);
        setToast?.("Failed to load orders.");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [open, uid]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="fixed top-0 right-0 h-full w-[90%] max-w-md bg-black/95 border-l border-lime-400/30 shadow-[0_0_60px_rgba(180,255,57,0.4)] z-[96] flex flex-col"
        >
          <div className="flex items-center justify-between p-6 border-b border-lime-400/20">
            <div className="flex items-center gap-2 text-lime-400 font-bold text-lg">
              <Package className="w-5 h-5" />
              <span>My Orders</span>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="text-gray-400 text-sm">Loading…</div>
            ) : orders.length === 0 ? (
              <div className="text-gray-500 text-sm">No orders yet.</div>
            ) : (
              <div className="space-y-3">
                {orders.map((o) => (
                  <div
                    key={o.id}
                    className="p-4 border border-lime-400/20 rounded-lg bg-gray-900/40 text-sm text-gray-300"
                  >
                    <div className="font-semibold text-white">
                      ₹{o.total} – {o.status}
                    </div>
                    <div className="text-xs text-gray-400">
                      Placed on {new Date(o.createdAt).toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-500">
                      Delivery: {o.deliveryDate}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
