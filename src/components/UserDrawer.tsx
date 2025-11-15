// src/components/UserDrawer.tsx
import { AnimatePresence, motion } from "framer-motion";
import {
  X,
  User,
  HelpCircle,
  FileText,
  Shield,
  Settings,
  Sliders,
  MapPin,
  Package,
} from "lucide-react";
import { Link } from "react-router-dom";
import { getAuth } from "firebase/auth";
import { useState } from "react";

import ManageAccountDrawer from "./ManageAccountDrawer";
import PreferencesDrawer from "./PreferencesDrawer";
import AddressBookDrawer from "./AddressBookDrawer";
import OrdersDrawer from "./OrdersDrawer";

type Props = {
  open: boolean;
  onClose: () => void;
  user: { uid: string; email: string } | null;
  setToast: (msg: string) => void;
};

export default function UserDrawer({ open, onClose, user, setToast }: Props) {
  const [manageOpen, setManageOpen] = useState(false);
  const [prefsOpen, setPrefsOpen] = useState(false);
  const [addrOpen, setAddrOpen] = useState(false);
  const [ordersOpen, setOrdersOpen] = useState(false);

  const handleLogout = () => {
    const auth = getAuth();
    auth.signOut();
    setToast("Signed out successfully.");
    onClose();
  };

  const isAuthed = !!user?.uid;

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 120, damping: 16 }}
            className="fixed top-0 right-0 h-full w-[90%] max-w-sm bg-black/95 border-l border-lime-400/30 shadow-[0_0_60px_rgba(180,255,57,0.4)] z-[90] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-lime-400/20">
              <div className="flex items-center gap-2 text-lime-400 font-bold text-lg">
                <User className="w-5 h-5" />
                <span>Account</span>
              </div>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
                aria-label="Close account drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-4">
              {isAuthed ? (
                <>
                  <div className="text-sm text-gray-400 mb-2">
                    Signed in as{" "}
                    <span className="text-lime-400">{user?.email}</span>
                  </div>

                  {/* Manage Account */}
                  <button
                    onClick={() => setManageOpen(true)}
                    className="w-full bg-gray-900/70 border border-lime-400/30 text-lime-400 font-semibold py-3 rounded-lg hover:bg-black/80 flex items-center justify-center gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    Manage Account
                  </button>

                  {/* Preferences */}
                  <button
                    onClick={() => setPrefsOpen(true)}
                    className="w-full bg-gray-900/70 border border-lime-400/30 text-lime-400 font-semibold py-3 rounded-lg hover:bg-black/80 flex items-center justify-center gap-2"
                  >
                    <Sliders className="w-4 h-4" />
                    Preferences
                  </button>

                  {/* Address Book */}
                  <button
                    onClick={() => setAddrOpen(true)}
                    className="w-full bg-gray-900/70 border border-lime-400/30 text-lime-400 font-semibold py-3 rounded-lg hover:bg-black/80 flex items-center justify-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    Address Book
                  </button>

                  {/* Orders */}
                  <button
                    onClick={() => setOrdersOpen(true)}
                    className="w-full bg-gray-900/70 border border-lime-400/30 text-lime-400 font-semibold py-3 rounded-lg hover:bg-black/80 flex items-center justify-center gap-2"
                  >
                    <Package className="w-4 h-4" />
                    My Orders
                  </button>

                  {/* Logout */}
                  <button
                    onClick={handleLogout}
                    className="w-full bg-black/60 border border-lime-400/30 text-lime-400 font-semibold py-3 rounded-lg hover:bg-black/80"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={onClose}
                    className="w-full bg-lime-400 text-black font-semibold py-3 rounded-lg text-sm hover:bg-lime-300 text-center"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={onClose}
                    className="w-full bg-black/60 border border-lime-400/30 text-lime-400 py-3 rounded-lg text-sm hover:bg-black/80 text-center"
                  >
                    Register
                  </Link>
                </>
              )}

              {/* Divider */}
              <div className="border-t border-lime-400/20 my-4" />

              {/* Links */}
              <Link
                to="/help"
                onClick={onClose}
                className="flex items-center gap-3 text-gray-400 hover:text-lime-400 text-sm"
              >
                <HelpCircle className="w-4 h-4" />
                Help / Support
              </Link>

              <Link
                to="/terms"
                onClick={onClose}
                className="flex items-center gap-3 text-gray-400 hover:text-lime-400 text-sm"
              >
                <FileText className="w-4 h-4" />
                Terms & Conditions
              </Link>

              <Link
                to="/privacy"
                onClick={onClose}
                className="flex items-center gap-3 text-gray-400 hover:text-lime-400 text-sm"
              >
                <Shield className="w-4 h-4" />
                Privacy Policy
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sub Drawers */}
      <ManageAccountDrawer
        open={manageOpen}
        onClose={() => setManageOpen(false)}
        uid={user?.uid}
        email={user?.email}
        setToast={setToast}
      />

      <PreferencesDrawer
        open={prefsOpen}
        onClose={() => setPrefsOpen(false)}
        uid={user?.uid}
        setToast={setToast}
      />

      <AddressBookDrawer
        open={addrOpen}
        onClose={() => setAddrOpen(false)}
        uid={user?.uid}
        setToast={setToast}
      />

      <OrdersDrawer
        open={ordersOpen}
        onClose={() => setOrdersOpen(false)}
        uid={user?.uid}
        setToast={setToast}
      />
    </>
  );
}
