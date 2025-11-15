import { AnimatePresence, motion } from "framer-motion";
import { X, Sliders, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "../lib/firebase";

type Props = {
  open: boolean;
  onClose: () => void;
  uid?: string | null;
  setToast?: (msg: string) => void;
};

type Preferences = {
  age: string;
  height: string;
  weight: string;
  size: string;
  color: string;
  notes: string;
};

const emptyPrefs: Preferences = {
  age: "",
  height: "",
  weight: "",
  size: "",
  color: "",
  notes: "",
};

export default function PreferencesDrawer({ open, onClose, uid, setToast }: Props) {
  const [prefs, setPrefs] = useState<Preferences>(emptyPrefs);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (k: keyof Preferences, v: any) =>
    setPrefs((p) => ({ ...p, [k]: v }));

  useEffect(() => {
    const run = async () => {
      if (!open || !uid) return;
      setLoading(true);
      try {
        const ref = doc(db, "users", uid);
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setPrefs({ ...emptyPrefs, ...(snap.data().preferences || {}) });
        }
      } catch {
        setToast?.("Failed to load preferences.");
      } finally {
        setLoading(false);
      }
    };
    run();
  }, [open, uid]);

  const save = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      await setDoc(doc(db, "users", uid), { preferences: prefs }, { merge: true });
      setToast?.("Preferences saved.");
      onClose();
    } catch {
      setToast?.("Failed to save preferences.");
    } finally {
      setSaving(false);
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
          className="fixed top-0 right-0 h-full w-[90%] max-w-md bg-black/95 border-l border-lime-400/30 shadow-[0_0_60px_rgba(180,255,57,0.4)] z-[94] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-lime-400/20">
            <div className="flex items-center gap-2 text-lime-400 font-bold text-lg">
              <Sliders className="w-5 h-5" />
              <span>Preferences</span>
            </div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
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
                <Input label="Age" value={prefs.age} onChange={(v) => update("age", v)} />
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Height (cm)" value={prefs.height} onChange={(v) => update("height", v)} />
                  <Input label="Weight (kg)" value={prefs.weight} onChange={(v) => update("weight", v)} />
                </div>
                <Input label="Preferred Size" value={prefs.size} onChange={(v) => update("size", v)} placeholder="e.g., M" />
                <Input label="Preferred Colour" value={prefs.color} onChange={(v) => update("color", v)} placeholder="e.g., Black, Lime" />
                <div>
                  <label className="block text-xs text-gray-400 mb-1">Other Preferences</label>
                  <textarea
                    value={prefs.notes}
                    onChange={(e) => update("notes", e.target.value)}
                    placeholder="Any specific fit, sport type, or material preferences"
                    className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-white outline-none focus:border-lime-400 min-h-[80px]"
                  />
                </div>
              </>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-lime-400/20 p-6 bg-black/60">
            <button
              disabled={saving}
              onClick={save}
              className="w-full bg-lime-400 text-black font-semibold py-3 rounded-lg hover:bg-lime-300 shadow-[0_0_25px_rgba(180,255,57,0.6)] flex items-center justify-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving…" : "Save Preferences"}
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
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 text-white outline-none focus:border-lime-400"
      />
    </div>
  );
}
