import { useEffect, useState } from "react";
import {
  addDoc,
  updateDoc,
  collection,
  doc,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { Link } from "react-router-dom";

// ---------- TYPES ----------
type ComboOptions = Record<string, string[]>;

type ProductDoc = {
  id?: string;
  name: string;
  category: string;
  price: number | string;
  rating: number | string;
  image: string;
  gallery: string[] | string;
  soldCount: number | string;
  views: number | string;
  description: string;
  specs: string[] | string;
  badges: string[] | string;
  sizes?: string[];
  color?: string;
  inStock: boolean;
  etaDays?: number;
  createdAt?: any;
  updatedAt?: any;
  comboIncludes?: string[];
  comboOptions?: ComboOptions; // stored as arrays in Firestore
};

const uploadToCloudinary = async (file: File): Promise<string> => {
  const data = new FormData();
  data.append("file", file);
  data.append("upload_preset", "kreedentials_store");

  const res = await fetch(
    "https://api.cloudinary.com/v1_1/dafoanpxr/image/upload",
    {
      method: "POST",
      body: data,
    }
  );

  const json = await res.json();
  return json.secure_url;
};


// ---------- COMPONENT ----------
export default function AddProduct() {
  const [products, setProducts] = useState<ProductDoc[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Master lists
  const itemTypes = [
    "T-Shirt",
    "Shorts",
    "Jacket",
    "Cap",
    "Socks",
    "Skirt",
    "Inner",
    "Visor",
    "One Piece",
  ];

  const categories = [
    "T-shirt",
    "T-Shirt and Shorts" ,
    "Shorts",
    "Jacket",
    "Cap",
    "Socks",
    "Girls Combo Set",
    "Boys Combo Set",
    "Unisex Combo Set",
    "Sport Visors",
  ];

  const comboCategories = [
    "Girls Combo Set",
    "Boys Combo Set",
    "Unisex Combo Set",
  ];

  const colorOptions = [
  // Boys / Girls / Unisex Colors
  "Navy Blue",
  "White",
  "Black",
  "Red",
  "Neon Yellow",
  "Grey",
  "Yellow",

  // Unisex Extra Shades
  "Melange Blue",
  "Melange Orange",

  // Additional Generic Colors Already Present
  "Neon Green",
  "Crimson Red",
  "Deep Blue",
  "Solar Yellow",
  "Midnight Black",
  "Vortex Red",
  "Aqua Blue",
  "Charcoal Gray",
  "Flare Orange",
  "Pure White",

  // Special Option
  "Customisation"
];


  const sizeOptions = ["XS", "S", "M", "L", "XL", "XXL"];

  const isCombo = (cat: string) => comboCategories.includes(cat);

  // ---------- FORM STATE ----------
  type FormState = {
  name: string;
  category: string;
  comboIncludes: string[];
  comboOptions: Record<string, string>;
  comboActive: Record<string, boolean>;
  price: string;
  rating: string;
  image: string;
  gallery: string;
  soldCount: string;
  views: string;
  description: string;
  specs: string;
  badges: string;
  sizes: string[];
  color: string;
  inStock: boolean;
};


  const [form, setForm] = useState<FormState>({
    name: "",
    category: "",
    comboIncludes: [],
    comboOptions: {},
    comboActive: {},
    price: "",
    rating: "",
    image: "",
    gallery: "",
    soldCount: "",
    views: "",
    description: "",
    specs: "",
    badges: "",
    sizes: [],
    color: "",
    inStock: true,
  });

  // ---------- LOAD PRODUCTS ----------
  useEffect(() => {
    const load = async () => {
      setLoadingList(true);
      const snap = await getDocs(collection(db, "products"));
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
      }));
      setProducts(list as ProductDoc[]);
      setLoadingList(false);
    };
    load();
  }, []);

  // ---------- HELPERS ----------
  const handleChange = (key: keyof FormState, value: any) =>
    setForm((f) => ({ ...f, [key]: value }));

  const toggleArrayValue = (
    key: "sizes" | "comboIncludes",
    value: string
  ) => {
    setForm((f) => {
      const arr = f[key];
      const exists = arr.includes(value);
      return {
        ...f,
        [key]: exists ? arr.filter((x) => x !== value) : [...arr, value],
      };
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm({
      name: "",
      category: "",
      comboIncludes: [],
      comboOptions: {},
      comboActive: {},
      price: "",
      rating: "",
      image: "",
      gallery: "",
      soldCount: "",
      views: "",
      description: "",
      specs: "",
      badges: "",
      sizes: [],
      color: "",
      inStock: true,
    });
  };

  // ---------- LOAD FOR EDIT ----------
  const loadForEdit = (p: ProductDoc) => {
    setEditingId(p.id || null);

    const comboOptionsRaw: Record<string,string> = {};
const comboActiveRaw: Record<string, boolean> = {};

if (p.comboOptions) {
  Object.entries(p.comboOptions).forEach(([key, arr]) => {
    comboOptionsRaw[key] = Array.isArray(arr) ? arr.join(", ") : "";
    comboActiveRaw[key] = true;  // 🔥 CUSTOMIZATION WAS ACTIVE
  });
}


    setForm({
      name: String(p.name ?? ""),
      category: String(p.category ?? ""),
      comboIncludes: Array.isArray(p.comboIncludes) ? p.comboIncludes : [],
      comboOptions: comboOptionsRaw,
      comboActive: comboActiveRaw,
      price:
        p.price !== undefined && p.price !== null ? String(p.price) : "",
      rating:
        p.rating !== undefined && p.rating !== null ? String(p.rating) : "",
      image: String(p.image ?? ""),
      gallery: Array.isArray(p.gallery)
        ? p.gallery.join(", ")
        : String(p.gallery ?? ""),
      soldCount:
        p.soldCount !== undefined && p.soldCount !== null
          ? String(p.soldCount)
          : "",
      views:
        p.views !== undefined && p.views !== null ? String(p.views) : "",
      description: String(p.description ?? ""),
      specs: Array.isArray(p.specs)
        ? p.specs.join("\n")
        : String(p.specs ?? ""),
      badges: Array.isArray(p.badges)
        ? p.badges.join(", ")
        : String(p.badges ?? ""),
      sizes: Array.isArray(p.sizes) ? p.sizes : [],
      color: String(p.color ?? ""),
      inStock: Boolean(p.inStock ?? true),
    });
  };

  // ---------- SAVE ----------
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // convert raw comboOptions strings → arrays for Firestore
      const comboOptionsPayload: ComboOptions = {};
      Object.entries(form.comboOptions).forEach(([key, raw]) => {
        const arr = String(raw)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
        if (arr.length > 0) {
          comboOptionsPayload[key] = arr;
        }
      });

      const payload = {
        name: form.name.trim(),
        category: form.category,
        comboIncludes: isCombo(form.category) ? form.comboIncludes : [],
        comboOptions: comboOptionsPayload,
        price: Number(form.price),
        rating: Number(form.rating),
        image: form.image.trim(),
        gallery: form.gallery
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        soldCount: form.soldCount ? Number(form.soldCount) : 0,
        views: form.views ? Number(form.views) : 0,
        description: form.description.trim(),
        specs: form.specs
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        badges: form.badges
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        sizes: form.sizes,
        color: form.color,
        inStock: form.inStock,
        etaDays: 5,
        updatedAt: serverTimestamp(),
      };

      if (editingId) {
        await updateDoc(doc(db, "products", editingId), payload);
      } else {
        await addDoc(collection(db, "products"), {
          ...payload,
          createdAt: serverTimestamp(),
        });
      }

      const snap = await getDocs(collection(db, "products"));
      setProducts(
        snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as ProductDoc[]
      );

      resetForm();
    } finally {
      setSaving(false);
    }
  };

  // ---------- UI ----------
  return (
    <div className="min-h-screen bg-black text-white p-4 md:p-6 flex flex-col lg:flex-row gap-6">
      {/* ========== SIDEBAR ========== */}
      <div className="lg:w-1/3 bg-gray-900/80 border border-lime-400/20 rounded-2xl p-4 shadow-[0_0_30px_rgba(180,255,57,0.2)] max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lime-400 font-semibold text-lg">Products</h2>
          <Link
            to="/store"
            className="text-xs text-lime-400 hover:text-lime-300"
          >
            View Store
          </Link>
        </div>

        <div className="flex-1 overflow-y-auto pr-1">
          {loadingList ? (
            <div className="text-gray-500 text-sm">Loading...</div>
          ) : products.length === 0 ? (
            <p className="text-gray-500 text-sm">No products found.</p>
          ) : (
            <ul className="space-y-2">
              {products.map((p) => (
                <li key={p.id}>
                  <button
                    onClick={() => loadForEdit(p)}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs sm:text-sm transition-all ${
                      editingId === p.id
                        ? "bg-lime-400 text-black border-lime-400 shadow-[0_0_15px_rgba(180,255,57,0.6)]"
                        : "bg-black/60 border-lime-400/30 text-gray-300 hover:text-lime-300 hover:border-lime-400/70"
                    }`}
                  >
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          onClick={resetForm}
          className="mt-4 w-full text-sm bg-black/80 border border-lime-400/40 text-lime-400 rounded-lg py-2 hover:bg-black hover:text-lime-200"
        >
          + Add New Product
        </button>
      </div>

      {/* ========== MAIN FORM ========== */}
      <div className="flex-1 bg-gray-900/80 border border-lime-400/20 rounded-2xl p-4 md:p-6 shadow-[0_0_40px_rgba(180,255,57,0.18)]">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <h1 className="text-lime-400 font-bold text-xl">
            {editingId ? "Edit Product" : "Add Product"}
          </h1>
          <span className="text-xs text-gray-500">
            Fill the details and hit{" "}
            <span className="text-lime-400">Save Product</span>
          </span>
        </div>

        <form onSubmit={save} className="space-y-6">
          {/* ========= BASIC DETAILS ========= */}
          <div>
            <h2 className="text-sm font-semibold text-lime-300 mb-2">
              Basic Details
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {/* Name */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Name of the Product
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => handleChange("name", e.target.value)}
                  placeholder="e.g. HyperShield Running Jacket"
                  className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
                />
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Category
                </label>
                <select
                  required
                  value={form.category}
                  onChange={(e) => handleChange("category", e.target.value)}
                  className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
                >
                  <option value="">Select category</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Base Color */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Base Color
                </label>
                <select
                  required
                  value={form.color}
                  onChange={(e) => handleChange("color", e.target.value)}
                  className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
                >
                  <option value="">Select color</option>
                  {colorOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Rating */}
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Rating (1–5)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  max={5}
                  value={form.rating}
                  onChange={(e) => handleChange("rating", e.target.value)}
                  placeholder="4.5"
                  className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
                />
              </div>
            </div>
          </div>

          {/* ========= COMBO INFO ========= */}
          <div className="space-y-3">
            {/* Combo Contains – only for combo categories */}
            {isCombo(form.category) && (
              <div>
                <h2 className="text-sm font-semibold text-lime-300 mb-1">
                  Combo Contains
                </h2>
                <p className="text-[11px] text-gray-500 mb-2">
                  Select all pieces that are part of this set (e.g. T-Shirt,
                  Shorts, Cap, Socks).
                </p>
                <div className="flex flex-wrap gap-2">
                  {itemTypes.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => toggleArrayValue("comboIncludes", item)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                        form.comboIncludes.includes(item)
                          ? "bg-lime-400 text-black border-lime-400 shadow-[0_0_10px_rgba(180,255,57,0.6)]"
                          : "bg-black/50 text-gray-300 border-lime-400/30 hover:text-lime-300"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Customisation Options – for ALL products */}
            <div>
              <h2 className="text-sm font-semibold text-lime-300 mb-1">
                Customisation Options
              </h2>
              <p className="text-[11px] text-gray-500 mb-3">
                For each item type, tick if it is customizable and enter options
                as{" "}
                <span className="text-lime-300">comma-separated values</span>.
                <br />
                Example:{" "}
                <span className="text-gray-300">
                  Melange Blue, Red/Black, Neon Yellow / Grey
                </span>
              </p>

              <div className="space-y-3 max-h-[260px] overflow-y-auto pr-1">
                {itemTypes.map((item) => {

                  return (
                    <div key={item} className="flex items-center gap-3">
                      {/* Toggle checkbox */}
                      <input
  type="checkbox"
  checked={!!form.comboActive[item]}
  onChange={(e) => {
    const enabled = e.target.checked;

    handleChange("comboActive", {
      ...form.comboActive,
      [item]: enabled,
    });

    if (!enabled) {
      const copy = { ...form.comboOptions };
      delete copy[item];
      handleChange("comboOptions", copy);
    } else {
      handleChange("comboOptions", {
        ...form.comboOptions,
        [item]: "",
      });
    }
  }}
  className="accent-lime-400"
/>

                      <span className="text-sm w-24">{item}</span>

                      {/* Input for comma + space text */}
                      <input
  type="text"
  disabled={!form.comboActive[item]}
  value={form.comboOptions[item] ?? ""}
  onChange={(e) =>
    handleChange("comboOptions", {
      ...form.comboOptions,
      [item]: e.target.value,
    })
  }
  placeholder="Melange Blue, Red/Black, Navy / White..."
  className="flex-1 bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-xs"
/>

                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* ========= PRICING & INVENTORY ========= */}
          <div>
            <h2 className="text-sm font-semibold text-lime-300 mb-2">
              Pricing & Inventory
            </h2>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Price (INR)
                </label>
                <input
                  required
                  type="number"
                  min={0}
                  value={form.price}
                  onChange={(e) => handleChange("price", e.target.value)}
                  placeholder="e.g. 3500"
                  className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Sold Count
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.soldCount}
                  onChange={(e) => handleChange("soldCount", e.target.value)}
                  placeholder="e.g. 120"
                  className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
                />
              </div>

              <div>
                <label className="block text-xs text-gray-400 mb-1">
                  Views
                </label>
                <input
                  type="number"
                  min={0}
                  value={form.views}
                  onChange={(e) => handleChange("views", e.target.value)}
                  placeholder="e.g. 800"
                  className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap gap-4 text-xs text-gray-300">
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={form.inStock}
                  onChange={() => handleChange("inStock", true)}
                  className="accent-lime-400"
                />
                In Stock
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="radio"
                  checked={!form.inStock}
                  onChange={() => handleChange("inStock", false)}
                  className="accent-lime-400"
                />
                Out of Stock
              </label>
            </div>
          </div>

          {/* ========= IMAGES ========= */}
<div>
  <h2 className="text-sm font-semibold text-lime-300 mb-2">
    Upload Product Images
  </h2>

  {/* MAIN IMAGE UPLOAD */}
  <div className="mb-3">
    <label className="block text-xs text-gray-400 mb-1">
      Main Image Upload
    </label>
    <input
      type="file"
      accept="image/*"
      onChange={async (e) => {
        if (!e.target.files?.[0]) return;
        const file = e.target.files[0];
        handleChange("image", "Uploading...");
        const url = await uploadToCloudinary(file);
        handleChange("image", url);
      }}
      className="block w-full text-sm text-gray-300"
    />

    {form.image && form.image !== "Uploading..." && (
      <img
        src={form.image}
        alt="Preview"
        className="w-24 h-24 object-cover rounded mt-2 border border-lime-400"
      />
    )}

    {form.image === "Uploading..." && (
      <p className="text-lime-400 text-xs mt-1">Uploading image...</p>
    )}
  </div>

  {/* GALLERY UPLOAD */}
  <div className="mb-3">
    <label className="block text-xs text-gray-400 mb-1">
      Gallery Images Upload
    </label>
    <input
      type="file"
      accept="image/*"
      multiple
      onChange={async (e) => {
        const files = Array.from(e.target.files || []);
        if (!files.length) return;

        handleChange("gallery", "Uploading...");
        const urls: string[] = [];

        for (const file of files) {
          const url = await uploadToCloudinary(file);
          urls.push(url);
        }

        handleChange("gallery", urls.join(", "));
      }}
      className="block w-full text-sm text-gray-300"
    />

    {form.gallery && form.gallery !== "Uploading..." && (
      <div className="flex gap-2 flex-wrap mt-2">
        {form.gallery.split(", ").map((url, i) => (
          <img
            key={i}
            src={url}
            className="w-20 h-20 object-cover rounded border border-lime-400"
          />
        ))}
      </div>
    )}

    {form.gallery === "Uploading..." && (
      <p className="text-lime-400 text-xs mt-1">Uploading gallery...</p>
    )}
  </div>
</div>


          {/* ========= SIZES ========= */}
          <div>
            <h2 className="text-sm font-semibold text-lime-300 mb-2">
              Sizes
            </h2>
            <div className="flex flex-wrap gap-2">
              {sizeOptions.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleArrayValue("sizes", s)}
                  className={`px-3 py-1.5 rounded-lg border text-xs font-semibold ${
                    form.sizes.includes(s)
                      ? "bg-lime-400 text-black border-lime-400 shadow-[0_0_10px_rgba(180,255,57,0.6)]"
                      : "bg-black/50 text-gray-300 border-lime-400/30 hover:text-lime-200"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* ========= DESCRIPTION & SPECS ========= */}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h2 className="text-sm font-semibold text-lime-300 mb-2">
                Description
              </h2>
              <textarea
                required
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="High-performance set engineered for moisture wicking, UV protection and all-day comfort..."
                className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm min-h-[100px] outline-none focus:border-lime-400"
              />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-lime-300 mb-2">
                Specs / Quality Checks
              </h2>
              <textarea
                value={form.specs}
                onChange={(e) => handleChange("specs", e.target.value)}
                placeholder={
                  "Moisture Wicking\nStretchable\nBreathable Fabric\nUV Protection\nAnti Microbial"
                }
                className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm min-h-[100px] outline-none focus:border-lime-400"
              />
            </div>
          </div>

          {/* ========= BADGES ========= */}
          <div>
            <h2 className="text-sm font-semibold text-lime-300 mb-2">
              Badges
            </h2>
            <input
              value={form.badges}
              onChange={(e) => handleChange("badges", e.target.value)}
              placeholder="Combo Set, High Performance, Match Ready"
              className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-sm outline-none focus:border-lime-400"
            />
          </div>

          {/* SAVE BUTTON */}
          <div className="pt-2">
            <button
              disabled={saving}
              className="w-full md:w-auto px-6 py-3 rounded-lg bg-lime-400 text-black font-semibold text-sm hover:bg-lime-300 shadow-[0_0_18px_rgba(180,255,57,0.7)] disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {saving
                ? "Saving..."
                : editingId
                ? "Update Product"
                : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
