import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAuth } from "firebase/auth";
import { motion } from "framer-motion";
import { ShieldCheck, Truck, CreditCard } from "lucide-react";
import OrderSummary from "../components/OrderSummary";

export default function Checkout() {
  const [user, setUser] = useState<any>(null);
  const [address, setAddress] = useState("");
  const nav = useNavigate();

  useEffect(() => {
    const auth = getAuth();
    const unsub = auth.onAuthStateChanged((u) => {
      if (!u) nav("/login");
      else setUser(u);
    });
    return () => unsub();
  }, [nav]);

  const handlePlaceOrder = () => {
    // In a real app, save the order in Firestore here.
    nav("/order-success");
  };

  return (
    <div className="min-h-screen bg-black text-white px-6 py-10 flex flex-col items-center">
      <div className="max-w-3xl w-full bg-gray-900/80 border border-lime-400/20 rounded-2xl p-6 shadow-[0_0_40px_rgba(180,255,57,0.15)]">
        <h1 className="text-2xl font-bold text-lime-400 mb-6">Checkout</h1>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Left Side — Address & Payment */}
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400">Shipping Address</label>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter your full address"
                className="w-full bg-black/50 border border-lime-400/30 rounded-lg p-3 mt-1 text-sm text-white placeholder-gray-500 focus:border-lime-400"
                rows={4}
              />
            </div>

            <div>
              <label className="text-sm text-gray-400 mb-2 block">
                Payment Method
              </label>
              <div className="flex flex-col gap-3">
                <div className="flex items-center gap-3 bg-black/40 border border-gray-700 rounded-lg p-3">
                  <CreditCard className="w-5 h-5 text-lime-400" />
                  <span>Card / UPI (coming soon)</span>
                </div>
                <div className="flex items-center gap-3 bg-black/40 border border-gray-700 rounded-lg p-3">
                  <Truck className="w-5 h-5 text-lime-400" />
                  <span>Cash on Delivery</span>
                </div>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.96 }}
              disabled={!address}
              onClick={handlePlaceOrder}
              className="w-full bg-lime-400 text-black font-semibold py-3 rounded-lg text-sm hover:bg-lime-300 disabled:opacity-50 shadow-[0_0_25px_rgba(180,255,57,0.6)]"
            >
              Place Order
            </motion.button>
          </div>

          {/* Right Side — Order Summary */}
          <OrderSummary />
        </div>
      </div>
    </div>
  );
}
