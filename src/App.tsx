// src/App.tsx
import { Route, Routes, Navigate, useLocation } from 'react-router-dom'
import Store from './pages/Store'
import Login from './pages/auth/Login'
import Register from './pages/auth/Register'
import AddProduct from './pages/AddProduct'
import { useAuth } from './state/AuthContext'
import CheckoutModal from "./components/CheckoutModal";
import OrderSuccess from "./pages/OrderSuccess";



function Protected({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  const location = useLocation()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lime-400">
        Loading...
      </div>
    )
  }
  return user ? children : <Navigate to="/login" replace state={{ from: location }} />
}

/** Hides Login/Register when user already signed in */
function PublicOnly({ children }: { children: JSX.Element }) {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lime-400">
        Loading...
      </div>
    )
  }
  return user ? <Navigate to="/store" replace /> : children
}

export default function App() {
  return (
    <Routes>
      {/* Default route */}
      <Route path="/" element={<Navigate to="/store" replace />} />

      {/* Public Store page — anyone can view */}
      <Route path="/store" element={<Store />} />

      {/* Protected route — only logged in users can access */}
      <Route
        path="/add-product"
        element={
          <Protected>
            <AddProduct />
          </Protected>
        }
      />

      {/* Auth pages — only show if user NOT logged in */}
      <Route
        path="/login"
        element={
          <PublicOnly>
            <Login />
          </PublicOnly>
        }
      />
      <Route
        path="/register"
        element={
          <PublicOnly>
            <Register />
          </PublicOnly>
        }
      />

      {/* 404 fallback */}
      <Route path="*" element={<div className="text-white p-8">Not Found</div>} />
    </Routes>
  )
}
