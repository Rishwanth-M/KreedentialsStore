// src/components/ManageAccountDrawer.tsx
import { AnimatePresence, motion } from "framer-motion";
import { X, User as UserIcon, Save, Key } from "lucide-react";
import { useEffect, useState } from "react";
import {
  doc,
  getDoc,
  setDoc,
  deleteField, // ✅ to remove legacy nested "profile"
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { getAuth, updatePassword } from "firebase/auth";

type Props = {
  open: boolean;
  onClose: () => void;
  uid?: string | null;
  setToast?: (msg: string) => void;
  email?: string | null; // pass user.email from UserDrawer
};

type Profile = {
  name: string;
  dob: string; // yyyy-mm-dd
  phone: string;
  gender: string;
  email: string; // read-only (from Auth)
  marketingOptIn: boolean;
};

const emptyProfile: Profile = {
  name: "",
  dob: "",
  phone: "",
  gender: "",
  email: "",
  marketingOptIn: false,
};

export default function ManageAccountDrawer({
  open,
  onClose,
  uid,
  setToast,
  email,
}: Props) {
  const [profile, setProfile] = useState<Profile>(emptyProfile);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // password
  const [password, setPassword] = useState("");
  const [changingPass, setChangingPass] = useState(false);

  const update = <K extends keyof Profile>(k: K, v: Profile[K]) =>
    setProfile((p) => ({ ...p, [k]: v }));

  // ✅ Load profile (handles BOTH legacy nested {profile:{...}} and flattened)
  useEffect(() => {
    const run = async () => {
      if (!open || !uid) return;
      setLoading(true);
      try {
        const ref = doc(db, "users", uid);
        const snap = await getDoc(ref);
        const authEmail = email || "";

        if (!snap.exists()) {
          setProfile({ ...emptyProfile, email: authEmail });
        } else {
          const data = snap.data() as any;

          // Prefer flattened fields; fallback to nested profile
          const flattened: Partial<Profile> = {
            name: data.name,
            dob: data.dob,
            phone: data.phone,
            gender: data.gender,
            email: data.email ?? authEmail,
            marketingOptIn: data.marketingOptIn,
          };

          const nested = data.profile ?? {};

          // merge precedence: flattened > nested > defaults
          const merged: Profile = {
            ...emptyProfile,
            ...nested,
            ...flattened,
            email: authEmail || flattened.email || nested.email || "",
          };

          setProfile(merged);
        }
      } catch {
        setToast?.("Failed to load profile.");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [open, uid, email, setToast]);

  // ✅ Save (always flattened) + delete legacy nested "profile"
  const save = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      const ref = doc(db, "users", uid);
      const payload: Profile & { profile?: any } = {
        ...profile,
        email: email || profile.email || "", // keep auth email
        // remove legacy nested field on merge
        profile: deleteField(),
      };
      await setDoc(ref, payload, { merge: true });

      setToast?.("Profile updated successfully!");
      // keep drawer open (so user sees changes), but state already updated
      // If you prefer closing: onClose();
    } catch (e) {
      console.error(e);
      setToast?.("Failed to save profile.");
    } finally {
      setSaving(false);
    }
  };

  // 🔐 Change password (Email/Password accounts only)
  const handlePasswordChange = async () => {
    try {
      setChangingPass(true);
      const auth = getAuth();
      if (!auth.currentUser) throw new Error("Not authenticated");
      // For sensitive actions Firebase may require recent login
      await updatePassword(auth.currentUser, password);
      setToast?.("Password updated successfully!");
      setPassword("");
    } catch (e: any) {
      console.error(e);
      const msg =
        e?.code === "auth/requires-recent-login"
          ? "Please sign out and sign in again, then try changing the password."
          : "Failed to update password.";
      setToast?.(msg);
    } finally {
      setChangingPass(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 120, damping: 16 }}
          className="fixed top-0 right-0 h-full w-[90%] max-w-md bg-black/95 border-l border-lime-400/30 shadow-[0_0_60px_rgba(180,255,57,0.4)] z-[95] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-lime-400/20">
            <div className="flex items-center gap-2 text-lime-400 font-bold text-lg">
              <UserIcon className="w-5 h-5" />
              <span>Manage Account</span>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
              aria-label="Close manage account"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {loading ? (
              <div className="text-sm text-gray-400">Loading…</div>
            ) : (
              <>
                <Input
                  label="Full Name"
                  value={profile.name}
                  onChange={(v) => update("name", v)}
                />
                <Input
                  label="Date of Birth"
                  type="date"
                  value={profile.dob}
                  onChange={(v) => update("dob", v)}
                />
                <Input
                  label="Mobile Number"
                  value={profile.phone}
                  onChange={(v) => update("phone", v)}
                />

                <Input label="Email" value={profile.email} disabled />

                <div>
                  <label className="block text-xs text-gray-400 mb-1">
                    Gender
                  </label>
                  <select
                    value={profile.gender}
                    onChange={(e) => update("gender", e.target.value)}
                    className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-white outline-none focus:border-lime-400"
                  >
                    <option value="">Select</option>
                    <option>Male</option>
                    <option>Female</option>
                    <option>Other</option>
                    <option>Prefer not to say</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 text-sm text-gray-300 pt-2">
                  <input
                    type="checkbox"
                    checked={profile.marketingOptIn}
                    onChange={(e) => update("marketingOptIn", e.target.checked)}
                    className="accent-lime-400"
                  />
                  Receive product updates & drops
                </label>

                {/* Password change */}
                <div className="pt-4 border-t border-lime-400/10">
                  <div className="text-xs text-gray-500 mb-1 uppercase tracking-wider">
                    Change Password
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="password"
                      placeholder="New password (min 6 chars)"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="flex-1 bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-white outline-none focus:border-lime-400"
                    />
                    <button
                      onClick={handlePasswordChange}
                      disabled={changingPass || password.length < 6}
                      className="bg-lime-400 text-black font-semibold px-3 py-2 rounded-lg hover:bg-lime-300 disabled:opacity-50 flex items-center gap-1"
                    >
                      <Key className="w-4 h-4" />
                      {changingPass ? "..." : "Change"}
                    </button>
                  </div>
                  <div className="text-[11px] text-gray-500 mt-1">
                    Tip: If you see a “requires recent login” error, sign out
                    and sign back in, then try again.
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-lime-400/20 p-6 bg-black/60">
            <button
              disabled={saving || !uid}
              onClick={save}
              className="w-full bg-lime-400 text-black font-semibold py-3 rounded-lg text-sm hover:bg-lime-300 shadow-[0_0_25px_rgba(180,255,57,0.6)] disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Changes"}
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
}: {
  label: string;
  value: string | undefined;
  onChange?: (v: string) => void;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <input
        type={type}
        value={value ?? ""} // ✅ always a defined string
        onChange={(e) => onChange?.(e.target.value)}
        disabled={disabled}
        className={`w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-white outline-none focus:border-lime-400 ${
          disabled ? "opacity-60 cursor-not-allowed" : ""
        }`}
      />
    </div>
  );
}
