# Kreedentials Store (Vite + React + TS)

Dark + lime pro-grade store UI with:
- Component splitting
- Firebase Auth (email/password) and Firestore products
- Local storage persistence
- Mock API `/api/products` via Express (dev)
- Mock Stripe checkout success modal
- Sort by (price, rating, best sellers)
- Skeleton loaders
- Accessibility improvements

## Quick Start

```bash
npm install
npm run dev
```
- Client: http://localhost:5173
- API: proxied to http://localhost:5174

## Firebase
Your config is in `src/lib/firebase.ts`. Make sure Firestore is enabled and a `products` collection exists (use **Add Product** page to insert).

## Add Product
Visit `/add-product` after signing in to add items. The Store listens to Firestore via realtime `onSnapshot`. If no products exist, it falls back to `/api/products` seed.

## Auth
- `/login`, `/register` (email/password)
- Protected routes: `/store`, `/add-product`

## Notes
- Styling mirrors your original design; components preserve classes and visuals.
