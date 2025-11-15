import { Mail, Instagram, Facebook, Twitter, Youtube } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 bg-black border-t border-lime-400/20 text-gray-400">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col md:flex-row md:justify-between gap-8">
        
        {/* Brand Section */}
        <div className="flex-1">
          <h2
            className="text-2xl font-extrabold text-lime-400 tracking-tight"
            style={{
              textShadow:
                "0 0 20px rgba(180,255,57,0.7), 0 0 40px rgba(180,255,57,0.4)",
            }}
          >
            KREEDENTIALS
          </h2>
          <p className="mt-2 text-sm text-gray-500 max-w-sm">
            Built for athletes. Designed for performance. Every product is tested,
            verified, and ready to push your limits.
          </p>
        </div>

        {/* Links Section */}
        <div className="flex flex-wrap gap-10 text-sm">
          <div>
            <h3 className="text-lime-400 font-semibold mb-2">Explore</h3>
            <ul className="space-y-2">
              <li><a href="/store" className="hover:text-lime-400 transition">Store</a></li>
              <li><a href="/about" className="hover:text-lime-400 transition">About Us</a></li>
              <li><a href="/contact" className="hover:text-lime-400 transition">Contact</a></li>
              <li><a href="/faq" className="hover:text-lime-400 transition">FAQs</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-lime-400 font-semibold mb-2">Support</h3>
            <ul className="space-y-2">
              <li><a href="/help" className="hover:text-lime-400 transition">Help Center</a></li>
              <li><a href="/terms" className="hover:text-lime-400 transition">Terms & Conditions</a></li>
              <li><a href="/privacy" className="hover:text-lime-400 transition">Privacy Policy</a></li>
            </ul>
          </div>
        </div>

        {/* Social Section */}
        <div className="flex flex-col items-start md:items-end justify-between gap-4">
          <div>
            <h3 className="text-lime-400 font-semibold mb-2">Follow Us</h3>
            <div className="flex gap-4">
              <a href="#" aria-label="Instagram" className="hover:text-lime-400 transition"><Instagram className="w-5 h-5" /></a>
              <a href="#" aria-label="Twitter" className="hover:text-lime-400 transition"><Twitter className="w-5 h-5" /></a>
              <a href="#" aria-label="Facebook" className="hover:text-lime-400 transition"><Facebook className="w-5 h-5" /></a>
              <a href="#" aria-label="YouTube" className="hover:text-lime-400 transition"><Youtube className="w-5 h-5" /></a>
              <a href="mailto:support@kreedentials.com" aria-label="Email" className="hover:text-lime-400 transition"><Mail className="w-5 h-5" /></a>
            </div>
          </div>

          <div className="text-xs text-gray-500 mt-4 md:mt-8">
            © {new Date().getFullYear()} <span className="text-lime-400">Kreedentials</span>. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}
