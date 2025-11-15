export default function SkeletonCard() {
  return (
    <div className="animate-pulse bg-gray-900/80 border border-lime-400/20 rounded-2xl overflow-hidden">
      <div className="w-full h-56 bg-gray-800" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-gray-800 w-2/3"></div>
        <div className="h-3 bg-gray-800 w-1/3"></div>
        <div className="h-4 bg-gray-800 w-1/2"></div>
        <div className="h-10 bg-gray-800 w-full rounded"></div>
      </div>
    </div>
  )
}
