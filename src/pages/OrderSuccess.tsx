import { motion } from "framer-motion";
import { CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";

export default function OrderSuccess() {
  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 12 }}
        className="text-center"
      >
        <CheckCircle className="w-20 h-20 text-lime-400 mx-auto mb-4" />
        <h1 className="text-2xl font-bold text-lime-400 mb-2">Order Placed!</h1>
        <p className="text-gray-400 mb-6">
          Thank you for your purchase. Your order is being processed.
        </p>
        <Link
          to="/store"
          className="bg-lime-400 text-black font-semibold px-6 py-3 rounded-lg text-sm hover:bg-lime-300 shadow-[0_0_25px_rgba(180,255,57,0.6)]"
        >
          Back to Store
        </Link>
      </motion.div>
    </div>
  );
}
