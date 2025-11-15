import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ShoppingCart,
  Heart,
  Search,
  Trophy,
  Flame,
  Crown,
  User as UserIcon,
} from "lucide-react";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import { useLocation, useNavigate, Link } from "react-router-dom";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  setDoc,
  deleteDoc,
  getDocs,
} from "firebase/firestore";
import { db } from "../lib/firebase";

import ProductCard from "../components/ProductCard";
import ProductDetailModal from "../components/ProductDetailModal";
import CartDrawer from "../components/CartDrawer";
import WishlistDrawer from "../components/WishlistDrawer";
import SortBar from "../components/SortBar";
import SkeletonCard from "../components/SkeletonCard";
import Toast from "../components/Toast";
import CheckoutSuccessModal from "../components/CheckoutSuccessModal";
import UserDrawer from "../components/UserDrawer";
import Footer from "../components/Footer";
import CheckoutModal from "../components/CheckoutModal";

import { Product } from "../types";

const categories = [
  "All",
  "T-shirt",
  "T-Shirt and Shorts",
  "Shorts",          
  "Jacket",
  "Cap",
  "Socks",
  "Girls Combo Set",         // ✅
  "Boys Combo Set",          // ✅
  "Unisex Combo Set",        // ✅
  "Sport Visors",
];


export default function Store() {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("relevance");
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [userDrawerOpen, setUserDrawerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [successOpen, setSuccessOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<
  {
    productId: number;
    qty: number;
    size: string | null;
    customizations?: Record<string, string>;      // 🔥 add this
  }[]
>([]);

  const [favorites, setFavorites] = useState<number[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const location = useLocation();

  /* ------------------ 🔐 AUTH & FIRESTORE SYNC ------------------ */
  useEffect(() => {
    const auth = getAuth();
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);

      if (u) {
        // 🔄 Listen to user cart
        const cartRef = collection(db, "users", u.uid, "cart");
        const unsubCart = onSnapshot(cartRef, (snap) => {
          const list = snap.docs.map((d) => {
  const data = d.data() as {
    productId: number;
    qty: number;
    size?: string | null;
    customizations?: Record<string, string>;      // 🔥
  };
  return {
    productId: data.productId,
    qty: data.qty,
    size: data.size ?? null,
    customizations: data.customizations ?? undefined,  // 🔥
  };
});

          setCart(list);
        });

        // ❤️ Listen to wishlist
        const wishRef = collection(db, "users", u.uid, "wishlist");
        const unsubWish = onSnapshot(wishRef, (snap) => {
          const favIds = snap.docs.map(
            (d) => (d.data() as { productId: number }).productId
          );
          setFavorites(favIds);
        });

        return () => {
          unsubCart();
          unsubWish();
        };
      } else {
        setCart([]);
        setFavorites([]);
      }
    });

    return () => unsub();
  }, []);

  /* ------------------ 🔥 FETCH PRODUCTS ------------------ */
  useEffect(() => {
    const qRef = query(collection(db, "products"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(qRef, (snap) => {
      const list: Product[] = snap.docs.map((d, i) => {
  const data = d.data() as any;
  return {
    id: data.id ?? i + 1,
    name: data.name,
    category: data.category,
    price: data.price,
    rating: data.rating,
    image: data.image,
    gallery: data.gallery ?? [data.image],
    soldCount: data.soldCount ?? 0,
    views: data.views ?? 0,
    etaDays: data.etaDays ?? 5,
    inStock: data.inStock ?? true,
    description: data.description ?? "",
    specs: data.specs ?? [],
    badges: data.badges ?? [],
    sizes: data.sizes ?? [],
    color: data.color ?? "",
    comboIncludes: data.comboIncludes ?? [],
    comboOptions: data.comboOptions ?? {},        // 🔹 add this
    selectedVariants: data.selectedVariants ?? {}, // 🔹 optional, if you save it
  };
});

      setProducts(list);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  /* ------------------ 🧮 FILTERS & SORTING ------------------ */
  const filteredProducts = useMemo(() => {
    let arr = products.filter(
      (p) =>
        (selectedCategory === "All" ? true : p.category === selectedCategory) &&
        p.name.toLowerCase().includes(search.toLowerCase().trim())
    );
    switch (sortBy) {
      case "price-asc":
        arr.sort((a, b) => a.price - b.price);
        break;
      case "price-desc":
        arr.sort((a, b) => b.price - a.price);
        break;
      case "rating-desc":
        arr.sort((a, b) => b.rating - a.rating);
        break;
      case "sold-desc":
        arr.sort((a, b) => b.soldCount - a.soldCount);
        break;
    }
    return arr;
  }, [products, selectedCategory, search, sortBy]);

  const wishlistProducts = products.filter((p) => favorites.includes(p.id));

  /* ------------------ 🛒 CART ACTIONS ------------------ */
  const goLogin = () =>
    navigate("/login", { replace: true, state: { from: location } });

  const saveCartToFirestore = async (
  uid: string,
  newCart: {
    productId: number;
    qty: number;
    size: string | null;
    customizations?: Record<string, string>;
  }[]
) => {

    const ref = collection(db, "users", uid, "cart");
    const old = await getDocs(ref);
    for (const d of old.docs) await deleteDoc(d.ref);
    for (const item of newCart) {
      const newRef = doc(ref);
      await setDoc(newRef, {
  productId: item.productId,
  qty: item.qty,
  size: item.size ?? null,
  customizations: item.customizations ?? null,   // 🔥 Firestore map
});

    }
  };

  const saveWishlistToFirestore = async (uid: string, favs: number[]) => {
    const ref = collection(db, "users", uid, "wishlist");
    const old = await getDocs(ref);
    for (const d of old.docs) await deleteDoc(d.ref);
    for (const id of favs) {
      const newRef = doc(ref);
      await setDoc(newRef, { productId: id });
    }
  };

  const onAddToCartClick = (
  p: Product,
  qty = 1,
  size?: string | null,
  customizations?: Record<string, string>      // 🔥 new arg
) => {
  if (!user) return goLogin();
  const safeSize = size ?? null;

  const newCustKey = JSON.stringify(customizations || {});

  const updated = (() => {
    const existing = cart.find(
      (it) =>
        it.productId === p.id &&
        it.size === safeSize &&
        JSON.stringify(it.customizations || {}) === newCustKey   // 🔥 match by variants too
    );

    if (existing) {
      // same product + size + customisation → increase qty
      return cart.map((it) =>
        it.productId === p.id &&
        it.size === safeSize &&
        JSON.stringify(it.customizations || {}) === newCustKey
          ? { ...it, qty: it.qty + qty }
          : it
      );
    } else {
      // new line item
      return [
        ...cart,
        {
          productId: p.id,
          qty,
          size: safeSize,
          customizations: customizations && Object.keys(customizations).length > 0
            ? customizations
            : undefined,
        },
      ];
    }
  })();

  saveCartToFirestore(user.uid, updated);
  setToast(`Added ${p.name} to cart`);
  setCartOpen(true);
};



  const updateCartQty = (pid: number, size: string | null, delta: number) => {
    if (!user) return;
    const safeSize = size ?? null;
    const updated = cart.map((it) =>
      it.productId === pid && it.size === safeSize
        ? { ...it, qty: Math.max(1, it.qty + delta) }
        : it
    );
    saveCartToFirestore(user.uid, updated);
  };

  const removeFromCart = (pid: number, size: string | null) => {
    if (!user) return;
    const safeSize = size ?? null;
    const updated = cart.filter(
      (it) => !(it.productId === pid && it.size === safeSize)
    );
    saveCartToFirestore(user.uid, updated);
  };

  const onHeartClick = async (id: number) => {
    if (!user) return goLogin();
    const newFavs = favorites.includes(id)
      ? favorites.filter((f) => f !== id)
      : [...favorites, id];
    setFavorites(newFavs);
    await saveWishlistToFirestore(user.uid, newFavs);
  };

  const checkout = () => {
    if (!user) return goLogin();
    setCartOpen(false);
    setCheckoutOpen(true);
  };

  const getDeliveryDate = (etaDays: number) => {
    const d = new Date();
    d.setDate(d.getDate() + etaDays);
    return d.toLocaleString("en-US", { month: "short", day: "numeric" });
  };

  /* ------------------ 💰 CALCULATED ------------------ */
  const cartItems = cart.map((c) => {
    const product = products.find((p) => p.id === c.productId);
    const price = product ? product.price : 0;
    return { ...c, product, lineTotal: price * c.qty };
  });
  const cartTotalNum = cartItems.reduce((s, i) => s + i.lineTotal, 0);
  const cartTotal = cartTotalNum.toFixed(2);
  const cartCount = cart.reduce((sum, c) => sum + c.qty, 0);

  /* ------------------ 🎨 UI ------------------ */
  return (
    <div className="relative min-h-screen bg-black text-white px-6 py-10 overflow-hidden">
      {/* Background glows */}
      <div className="pointer-events-none absolute -z-10 top-1/3 left-1/4 w-[500px] h-[500px] rounded-full blur-[180px] bg-lime-400/20" />
      <div className="pointer-events-none absolute -z-10 bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[160px] bg-lime-400/10" />

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6 mb-10">
        <div>
          <div className="flex items-center gap-3">
            <h1
              className="text-4xl font-extrabold tracking-tight text-lime-400"
              style={{
                textShadow:
                  "0 0 20px rgba(180,255,57,0.7), 0 0 40px rgba(180,255,57,0.4)",
              }}
            >
              KREEDENTIALS STORE
            </h1>
            <div className="text-[10px] px-2 py-[2px] rounded bg-lime-400 text-black font-bold leading-none shadow-[0_0_15px_rgba(180,255,57,0.8)]">
              BETA
            </div>
          </div>
          <div className="mt-2 text-gray-400 text-sm max-w-xl leading-relaxed">
            Gear, fuel, recovery tech. Handpicked for athletes chasing top tier.
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex-1 flex flex-col gap-4 lg:max-w-md relative">
          <div className="relative flex items-center">
            <Search className="absolute left-3 top-3 text-lime-400 w-5 h-5" />
            <input
              className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg pl-10 pr-12 py-3 text-white placeholder-gray-500 outline-none focus:border-lime-400"
              placeholder="Search your products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <SortBar value={sortBy} onChange={setSortBy} />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="bg-gray-900/70 border border-lime-400/30 rounded-lg px-4 py-2 text-sm text-white outline-none focus:border-lime-400"
            >
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setCartOpen(true)}
                className="flex items-center gap-2 bg-lime-400 text-black font-semibold px-4 py-2 rounded-lg hover:bg-lime-300"
              >
                <ShoppingCart className="w-5 h-5" />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="text-[10px] bg-black text-lime-400 px-2 py-[2px] rounded font-bold">
                    {cartCount}
                  </span>
                )}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => setWishlistOpen(true)}
                className="flex items-center gap-2 bg-black/50 border border-lime-400/30 text-lime-400 px-4 py-2 rounded-lg hover:bg-black/80"
              >
                <Heart className="w-5 h-5 text-pink-400" />
                <span>Wishlist</span>
              </motion.button>
            </div>
          </div>
        </div>
      </div>

      {/* 👤 User Drawer Button */}
      <button
        onClick={() => setUserDrawerOpen(true)}
        className="absolute right-3 top-2.5 flex items-center justify-center w-8 h-8 rounded-full bg-black/70 border border-lime-400/40 text-lime-400 hover:bg-lime-400 hover:text-black transition-all"
      >
        <UserIcon className="w-5 h-5" />
      </button>

      {/* Product Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredProducts.map((p) => (
            <ProductCard
              key={p.id}
              p={p}
              isFav={favorites.includes(p.id)}
              onToggleFav={() => onHeartClick(p.id)}
              onOpen={setActiveProduct}
              onAdd={(pp) => onAddToCartClick(pp, 1)}
              getDeliveryDate={getDeliveryDate}
            />
          ))}
        </div>
      )}

      {/* Drawers & Modals */}
      <ProductDetailModal
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onAdd={(pp, qty, size, custom) =>
        onAddToCartClick(pp, qty, size, custom)
      }
        getDeliveryDate={getDeliveryDate}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        items={cartItems}
        total={cartTotal}
        onDec={(id, size) => updateCartQty(id, size, -1)}
        onInc={(id, size) => updateCartQty(id, size, +1)}
        onRemove={removeFromCart}
        onCheckout={checkout}
        isAuthed={!!user}
      />

      <WishlistDrawer
        open={wishlistOpen}
        onClose={() => setWishlistOpen(false)}
        items={wishlistProducts}
        favorites={favorites}
        onToggle={onHeartClick}
        onOpen={setActiveProduct}
        onAdd={(p) => onAddToCartClick(p, 1)}
        isAuthed={!!user}
      />

      <UserDrawer
        open={userDrawerOpen}
        onClose={() => setUserDrawerOpen(false)}
        user={user}
        setToast={setToast}
      />

      <CheckoutModal
        open={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        uid={user?.uid}
        items={cartItems}
        subtotal={cartTotalNum}
        setToast={setToast}
        onOrderPlaced={() => setCart([])}
      />

      <CheckoutSuccessModal
        open={successOpen}
        onClose={() => setSuccessOpen(false)}
      />

      {toast && <Toast text={toast} />}

      {/* Admin Add Product Button */}
      <div className="fixed bottom-4 right-4 text-xs">
        <Link
          to="/add-product"
          className="bg-black/60 border border-lime-400/30 text-lime-400 px-3 py-2 rounded-lg hover:bg-black/80"
        >
          Add Product
        </Link>
      </div>

      <Footer />
    </div>
  );
}
