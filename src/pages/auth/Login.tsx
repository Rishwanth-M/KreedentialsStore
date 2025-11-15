import { useState, useEffect } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { Link, useNavigate, useLocation } from "react-router-dom";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loggedIn, setLoggedIn] = useState(false);

  const nav = useNavigate();
  const location = useLocation();

  // 🔁 Handle login
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      setLoggedIn(true); // ✅ Trigger redirect later
    } catch (err: any) {
      setError(err.message);
    }
  };

  // ✅ Redirect after login (safe and warning-free)
  useEffect(() => {
    if (loggedIn) {
      // If user came from a protected route, return them there
      const from = (location.state as any)?.from?.pathname || "/store";
      const t = setTimeout(() => nav(from, { replace: true }), 100);
      return () => clearTimeout(t);
    }
  }, [loggedIn, nav, location]);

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
          KREEDENTIALS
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
            Sign In
          </button>
        </div>
        <div className="text-xs text-gray-400 mt-4">
          No account?{" "}
          <Link className="text-lime-400" to="/register">
            Register
          </Link>
        </div>
      </form>
    </div>
  );
}
