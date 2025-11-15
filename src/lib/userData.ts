// src/lib/userData.ts
import { db } from "./firebase";
import {
  collection,
  doc,
  getDocs,
  setDoc,
  addDoc,
  deleteDoc,
  getDoc,
  updateDoc,
} from "firebase/firestore";

/* ----------------- helpers ----------------- */
const normalizeCartItem = (i: { productId: number; qty: number; size?: string | null }) => ({
  productId: i.productId,
  qty: i.qty,
  // Firestore-safe: never undefined
  size: i.size ?? null,
});

/* ----------------- CART & WISHLIST ----------------- */

export async function saveCart(
  uid: string,
  cart: { productId: number; qty: number; size?: string | null }[]
) {
  const ref = collection(db, "users", uid, "cart");
  const old = await getDocs(ref);
  for (const d of old.docs) await deleteDoc(d.ref);

  for (const item of cart) {
    const newRef = doc(ref);
    await setDoc(newRef, normalizeCartItem(item));
  }
}

export async function saveWishlist(uid: string, fav: number[]) {
  const ref = collection(db, "users", uid, "wishlist");
  const old = await getDocs(ref);
  for (const d of old.docs) await deleteDoc(d.ref);
  for (const id of fav) {
    const newRef = doc(ref);
    await setDoc(newRef, { productId: id });
  }
}

export async function loadCart(
  uid: string
): Promise<{ productId: number; qty: number; size: string | null }[]> {
  const ref = collection(db, "users", uid, "cart");
  const snap = await getDocs(ref);
  return snap.docs.map((d) => {
    const data = d.data() as { productId: number; qty: number; size?: string | null };
    return {
      productId: data.productId,
      qty: data.qty,
      size: data.size ?? null, // tolerate missing / undefined
    };
  });
}

export async function loadWishlist(uid: string): Promise<number[]> {
  const ref = collection(db, "users", uid, "wishlist");
  const snap = await getDocs(ref);
  return snap.docs.map((d) => (d.data() as { productId: number }).productId);
}

/* ---------------------------------------------------------------------
   ADDRESS MANAGEMENT
--------------------------------------------------------------------- */

export type Address = {
  id?: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault?: boolean;
};

export async function loadAddresses(uid: string): Promise<Address[]> {
  const listRef = collection(db, "users", uid, "addresses");
  const snap = await getDocs(listRef);
  const userDoc = await getDoc(doc(db, "users", uid));
  const defaultId = userDoc.exists()
    ? (userDoc.data().defaultAddressId as string | undefined)
    : undefined;

  return snap.docs.map((d) => {
    const data = d.data() as Address;
    return { ...data, id: d.id, isDefault: d.id === defaultId };
  });
}

export async function addAddress(
  uid: string,
  addr: Address,
  setDefault = false
) {
  const listRef = collection(db, "users", uid, "addresses");
  const newRef = doc(listRef);
  await setDoc(newRef, {
    fullName: addr.fullName,
    phone: addr.phone,
    line1: addr.line1,
    line2: addr.line2 ?? "",
    city: addr.city,
    state: addr.state,
    postalCode: addr.postalCode,
    country: addr.country,
  });
  if (setDefault) {
    await setDefaultAddress(uid, newRef.id);
  }
}

export async function updateAddress(uid: string, id: string, addr: Address) {
  const ref = doc(db, "users", uid, "addresses", id);
  await setDoc(
    ref,
    {
      fullName: addr.fullName,
      phone: addr.phone,
      line1: addr.line1,
      line2: addr.line2 ?? "",
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
    },
    { merge: true }
  );
}

export async function removeAddress(uid: string, id: string) {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  if (userSnap.exists() && userSnap.data().defaultAddressId === id) {
    await updateDoc(userRef, { defaultAddressId: null });
  }
  await deleteDoc(doc(db, "users", uid, "addresses", id));
}

export async function setDefaultAddress(uid: string, id: string) {
  const userRef = doc(db, "users", uid);
  await setDoc(userRef, { defaultAddressId: id }, { merge: true });
}

export async function getDefaultAddress(uid: string): Promise<Address | null> {
  const userRef = doc(db, "users", uid);
  const userSnap = await getDoc(userRef);
  if (!userSnap.exists()) return null;
  const defaultId = userSnap.data().defaultAddressId as string | undefined;
  if (!defaultId) return null;
  const addrSnap = await getDoc(doc(db, "users", uid, "addresses", defaultId));
  if (!addrSnap.exists()) return null;
  return { ...(addrSnap.data() as Address), id: defaultId, isDefault: true };
}

/* ---------------------------------------------------------------------
   ORDERS & CART MANAGEMENT
--------------------------------------------------------------------- */

// ✅ Clear all items from user's cart
export async function clearCart(uid: string) {
  const ref = collection(db, "users", uid, "cart");
  const snap = await getDocs(ref);
  for (const docSnap of snap.docs) {
    await deleteDoc(docSnap.ref);
  }
}

// ✅ Save a new order in users/{uid}/orders
export async function saveOrder(uid: string, order: any) {
  const ref = collection(db, "users", uid, "orders");
  await addDoc(ref, order);
}

// ✅ Load user's orders (for Orders Drawer)
export async function loadOrders(uid: string) {
  const ref = collection(db, "users", uid, "orders");
  const snap = await getDocs(ref);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

/* ---------------------------------------------------------------------
   UTILITY HELPERS
--------------------------------------------------------------------- */

// Strip undefined values before writing to Firestore
export function removeUndefined(obj: Record<string, any>) {
  return Object.fromEntries(Object.entries(obj).filter(([_, v]) => v !== undefined));
}
