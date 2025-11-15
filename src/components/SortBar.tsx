type Props = { value: string, onChange: (v: string) => void }
export default function SortBar({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2 text-xs text-gray-400">
      <span className="uppercase tracking-wider">Sort by</span>
      <select
        aria-label="Sort products"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-black/50 border border-lime-400/30 rounded-lg px-3 py-2 text-white outline-none hover:bg-black/70"
      >
        <option value="relevance">Relevance</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="rating-desc">Rating</option>
        <option value="sold-desc">Best Sellers</option>
      </select>
    </div>
  )
}
