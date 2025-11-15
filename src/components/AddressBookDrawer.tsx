// src/components/AddressBookDrawer.tsx
import React, { useEffect, useState, memo } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X, Plus, Edit2, Trash2, Check } from "lucide-react";
import {
  Address,
  loadAddresses,
  addAddress,
  updateAddress,
  removeAddress,
  setDefaultAddress,
} from "../lib/userData";

type Props = {
  open: boolean;
  onClose: () => void;
  uid?: string | null;
  setToast?: (msg: string) => void;
};

const emptyAddr: Address = {
  fullName: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

/** Memoized field so inputs don't remount on parent re-renders */
const Field = memo(function Field({
  label,
  value,
  onChange,
  placeholder,
  autoFocus = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
}) {
  return (
    <div>
      <label className="block text-xs text-gray-400 mb-1">{label}</label>
      <input
        autoFocus={autoFocus}
        value={value ?? ""} // keep controlled
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-3 py-2 outline-none focus:border-lime-400 text-white"
      />
    </div>
  );
});

export default function AddressBookDrawer({
  open,
  onClose,
  uid,
  setToast,
}: Props) {
  const [list, setList] = useState<Address[]>([]);
  const [loading, setLoading] = useState(false);

  // holds { id?: string } when editing, otherwise null
  const [editing, setEditing] = useState<null | { id?: string }>(null);
  const [form, setForm] = useState<Address>(emptyAddr);
  const [saving, setSaving] = useState(false);

  // Load once when drawer opens (or user changes)
  useEffect(() => {
    if (!open || !uid) return;
    (async () => {
      setLoading(true);
      try {
        const addrs = await loadAddresses(uid);
        setList(addrs);
      } catch {
        setToast?.("Failed to load addresses.");
      } finally {
        setLoading(false);
      }
    })();
  }, [open, uid, setToast]);

  const startAdd = () => {
    setEditing({ id: undefined });
    // fresh clone of defaults
    setForm({ ...emptyAddr });
  };

  const startEdit = (addr: Address) => {
    setEditing({ id: addr.id });
    // IMPORTANT: clone into a fresh object so inputs aren't tied to list item reference
    setForm({
      ...emptyAddr,
      fullName: addr.fullName ?? "",
      phone: addr.phone ?? "",
      line1: addr.line1 ?? "",
      line2: addr.line2 ?? "",
      city: addr.city ?? "",
      state: addr.state ?? "",
      postalCode: addr.postalCode ?? "",
      country: addr.country ?? "",
      // do NOT carry isDefault/id into the form object; keep them separate
    });
  };

  const refreshOnce = async () => {
    if (!uid) return;
    const addrs = await loadAddresses(uid);
    setList(addrs);
  };

  const save = async () => {
    if (!uid) return;
    setSaving(true);
    try {
      if (editing?.id) {
        await updateAddress(uid, editing.id, form);
        setToast?.("Address updated.");
      } else {
        await addAddress(uid, form, list.length === 0 /* first becomes default */);
        setToast?.("Address added.");
      }
      setEditing(null);
      await refreshOnce();
    } catch {
      setToast?.("Failed to save address.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id?: string) => {
    if (!uid || !id) return;
    try {
      await removeAddress(uid, id);
      setToast?.("Address removed.");
      await refreshOnce();
    } catch {
      setToast?.("Failed to remove address.");
    }
  };

  const makeDefault = async (id?: string) => {
    if (!uid || !id) return;
    try {
      await setDefaultAddress(uid, id);
      setToast?.("Default address set.");
      await refreshOnce();
    } catch {
      setToast?.("Failed to set default.");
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
          className="fixed top-0 right-0 h-full w-[90%] max-w-md bg-black/95 border-l border-lime-400/30 shadow-[0_0_60px_rgba(180,255,57,0.4)] z-[96] flex flex-col"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-lime-400/20">
            <div className="text-lime-400 font-bold text-lg">Address Book</div>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-white bg-white/5 rounded-lg p-2 border border-white/10"
              aria-label="Close address book"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6">
            {loading ? (
              <div className="text-sm text-gray-400">Loading…</div>
            ) : (
              <>
                {list.length === 0 && (
                  <div className="text-sm text-gray-500 mb-4">
                    No saved addresses yet.
                  </div>
                )}

                <div className="space-y-3">
                  {list.map((a) => (
                    <div
                      key={a.id}
                      className="p-4 rounded-xl border border-lime-400/20 bg-gray-900/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="text-sm text-white">
                          <div className="font-semibold">{a.fullName}</div>
                          <div className="text-gray-400">{a.phone}</div>
                          <div className="text-gray-400">
                            {a.line1}
                            {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state}{" "}
                            {a.postalCode}, {a.country}
                          </div>
                          {a.isDefault && (
                            <div className="mt-1 text-[10px] inline-block px-2 py-[2px] rounded bg-lime-400 text-black font-bold">
                              DEFAULT
                            </div>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                          <button
                            onClick={() => startEdit(a)}
                            className="text-xs bg-black/60 border border-lime-400/30 text-lime-400 px-3 py-1 rounded hover:bg-black/80 flex items-center gap-1"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </button>
                          {!a.isDefault && (
                            <button
                              onClick={() => makeDefault(a.id)}
                              className="text-xs bg-black/60 border border-lime-400/30 text-lime-400 px-3 py-1 rounded hover:bg-black/80 flex items-center gap-1"
                            >
                              <Check className="w-3 h-3" />
                              Make Default
                            </button>
                          )}
                          <button
                            onClick={() => remove(a.id)}
                            className="text-xs text-red-400 hover:text-red-300 px-3 py-1"
                          >
                            <Trash2 className="inline w-3 h-3 mr-1" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add new */}
                <div className="mt-6">
                  <button
                    onClick={startAdd}
                    className="w-full bg-lime-400 text-black font-semibold py-3 rounded-lg text-sm hover:bg-lime-300 flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Address
                  </button>
                </div>

                {/* Edit/Add Form */}
                {editing && (
                  <div
                    className="mt-6 p-4 rounded-xl border border-lime-400/20 bg-gray-900/60"
                    // key keeps this form stable while editing the same card
                    key={editing.id ?? "new"}
                  >
                    <div className="text-sm text-white font-semibold mb-3">
                      {editing.id ? "Edit Address" : "New Address"}
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      <Field
                        label="Full Name"
                        value={form.fullName}
                        onChange={(v) => setForm((f) => ({ ...f, fullName: v }))}
                        autoFocus
                      />
                      <Field
                        label="Phone"
                        value={form.phone}
                        onChange={(v) => setForm((f) => ({ ...f, phone: v }))}
                      />
                      <Field
                        label="Address Line 1"
                        value={form.line1}
                        onChange={(v) => setForm((f) => ({ ...f, line1: v }))}
                      />
                      <Field
                        label="Address Line 2 (optional)"
                        value={form.line2 ?? ""}
                        onChange={(v) => setForm((f) => ({ ...f, line2: v }))}
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="City"
                          value={form.city}
                          onChange={(v) => setForm((f) => ({ ...f, city: v }))}
                        />
                        <Field
                          label="State / Region"
                          value={form.state}
                          onChange={(v) => setForm((f) => ({ ...f, state: v }))}
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="Postal Code"
                          value={form.postalCode}
                          onChange={(v) =>
                            setForm((f) => ({ ...f, postalCode: v }))
                          }
                        />
                        <Field
                          label="Country"
                          value={form.country}
                          onChange={(v) => setForm((f) => ({ ...f, country: v }))}
                        />
                      </div>
                    </div>

                    <div className="flex items-center gap-3 mt-4">
                      <button
                        disabled={saving}
                        onClick={save}
                        className="flex-1 bg-lime-400 text-black font-semibold py-2 rounded-lg text-sm hover:bg-lime-300"
                      >
                        {saving ? "Saving…" : "Save"}
                      </button>
                      <button
                        onClick={() => setEditing(null)}
                        className="flex-1 bg-black/60 border border-lime-400/30 text-lime-400 font-semibold py-2 rounded-lg text-sm hover:bg-black/80"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
