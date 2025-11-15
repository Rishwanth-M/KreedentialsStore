import { useState, useEffect } from "react";
import { createUserWithEmailAndPassword, onAuthStateChanged } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { Link, useNavigate } from "react-router-dom";

export default function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const nav = useNavigate();
  const [created, setCreated] = useState(false);

  // 🧠 Step 1: handle sign-up
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await createUserWithEmailAndPassword(auth, email, password);
      setCreated(true); // ✅ trigger navigation later
    } catch (err: any) {
      setError(err.message);
    }
  };

  // 🧠 Step 2: navigate after sign-up completes (safe timing)
  useEffect(() => {
    if (created) {
      // Small timeout to ensure Auth state is synced first
      const t = setTimeout(() => nav("/store"), 100);
      return () => clearTimeout(t);
    }
  }, [created, nav]);

  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <form
        onSubmit={submit}
        className="w-full max-w-sm bg-gray-900/80 border border-lime-400/20 rounded-2xl p-6 shadow-[0_0_40px_rgba(180,255,57,0.15)]"
      >
        <h1
          className="text-2xl font-extrabold tracking-tight text-lime-400 mb-4"
          style={{
            textShadow:
              "0 0 20px rgba(180,255,57,0.7), 0 0 40px rgba(180,255,57,0.4)",
          }}
        >
          Create Account
        </h1>
        <div className="space-y-3">
          <input
            aria-label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email"
            className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 outline-none focus:border-lime-400"
          />
          <input
            aria-label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full bg-gray-900/70 border border-lime-400/30 rounded-lg px-4 py-3 text-white placeholder-gray-500 outline-none focus:border-lime-400"
          />
          {error && <div className="text-red-400 text-sm">{error}</div>}
          <button className="w-full bg-lime-400 text-black font-semibold py-3 rounded-lg text-sm hover:bg-lime-300">
            Register
          </button>
        </div>
        <div className="text-xs text-gray-400 mt-4">
          Have an account?{" "}
          <Link className="text-lime-400" to="/login">
            Sign in
          </Link>
        </div>
      </form>
    </div>
  );
}
