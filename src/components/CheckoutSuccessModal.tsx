import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle, X } from 'lucide-react'

export default function CheckoutSuccessModal({ open, onClose }: { open: boolean, onClose:()=>void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-black/70 flex items-center justify-center">
          <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
            className="bg-black border border-lime-400/30 rounded-2xl p-8 text-center shadow-[0_0_40px_rgba(180,255,57,0.3)] text-white">
            <div className="flex justify-end -mt-2 -mr-2">
              <button onClick={onClose} aria-label="Close success modal" className="text-gray-500 hover:text-white"><X/></button>
            </div>
            <CheckCircle className="w-14 h-14 text-lime-400 mx-auto mb-3" />
            <h3 className="text-xl font-bold text-lime-400 mb-2">Payment Successful</h3>
            <p className="text-gray-300">Your order is confirmed and will be dispatched soon.</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
