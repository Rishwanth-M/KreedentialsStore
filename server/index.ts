import express from 'express'
import cors from 'cors'

const app = express()
app.use(cors())
app.use(express.json())

const seed = [
  {
    id: 1,
    name: "HyperSprint Carbon V2 Shoes",
    category: "Shoes",
    price: 149.99,
    rating: 5,
    image: "https://images.unsplash.com/photo-1600185365222-149af0a915cb?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1600185365222-149af0a915cb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600185364515-eb66f64e5681?auto=format&fit=crop&w=800&q=80",
    ],
    soldCount: 312,
    views: 1402,
    etaDays: 3,
    inStock: true,
    description: "Explosive acceleration carbon plate midsole. Micro-weave upper.",
    specs: ["Carbon plate propulsion core","Energy return: 94%","Stability wrap heel-lock","Surface: Track / Court","Weight: 210g"],
    badges: ["PRO GRADE", "TOP SPEED"],
    sizes: ["US 7","US 8","US 9","US 10","US 11","US 12"]
  },
  {
    id: 2,
    name: "Impact Elite Training Gloves",
    category: "Gear",
    price: 59.99,
    rating: 4,
    image: "https://images.unsplash.com/photo-1595974732837-22e1e6a7455a?auto=format&fit=crop&w=800&q=80",
    gallery: [
      "https://images.unsplash.com/photo-1595974732837-22e1e6a7455a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=800&q=80",
    ],
    soldCount: 188,
    views: 756,
    etaDays: 2,
    inStock: true,
    description: "ShockGuard palm padding + wrist stabilization band.",
    specs: ["ShockGuard™ knuckle damping","WristLock support strap","Anti-slip intelligent palm texture"],
    badges: ["COACH APPROVED"]
  }
]

app.get('/api/products', (req, res) => {
  res.json({ products: seed })
})

const PORT = 5174
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`)
})
