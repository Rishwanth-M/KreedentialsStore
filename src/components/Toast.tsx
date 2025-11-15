import { useEffect, useState } from 'react'

export default function Toast({ text }: { text: string }) {
  const [show, setShow] = useState(true)
  useEffect(() => {
    const t = setTimeout(() => setShow(false), 1800)
    return () => clearTimeout(t)
  }, [])
  if (!show) return null
  return (
    <div role="status" aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-black/80 border border-lime-400/30 text-lime-400 px-4 py-2 rounded-lg shadow-[0_0_20px_rgba(180,255,57,0.5)] z-[120]">
      {text}
    </div>
  )
}
