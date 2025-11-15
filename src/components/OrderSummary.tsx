import { ShieldCheck } from "lucide-react";

export default function OrderSummary() {
  // Example values; you can use props or context here
  const subtotal = 200;
  const shipping = 20;
  const total = subtotal + shipping;

  return (
    <div className="bg-black/60 border border-lime-400/20 rounded-xl p-5 h-fit">
      <h2 className="text-lg font-semibold text-lime-400 mb-4">Order Summary</h2>
      <div className="space-y-2 text-sm text-gray-300">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping</span>
          <span>${shipping.toFixed(2)}</span>
        </div>
        <div className="border-t border-lime-400/20 my-3" />
        <div className="flex justify-between font-semibold text-white">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-gray-500 mt-4">
        <ShieldCheck className="w-4 h-4 text-lime-400" />
        <span>Secure checkout · 100% encrypted</span>
      </div>
    </div>
  );
}
