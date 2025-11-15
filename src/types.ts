export type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  rating: number;
  image: string;
  gallery: string[];
  soldCount: number;
  views: number;
  etaDays: number;
  inStock: boolean;
  description: string;
  specs: string[];
  badges: string[];
  sizes: string[];
  color: string;

  // 🔹 already there
  comboIncludes?: string[];

  // 🔹 add these two
  comboOptions?: Record<string, string[]>;      // from Firestore
  selectedVariants?: Record<string, string>;    // user’s chosen combo per piece (optional)
};
