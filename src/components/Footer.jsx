import { Link } from "@tanstack/react-router";
import { Twitter, Instagram, Facebook } from "lucide-react";
import { useState } from "react";
import logo from "@/assets/logo.png";
const columns = [
  { title: "Useful Links", items: ["Our Blog", "Services", "News", "Contact"] },
  { title: "Support", items: ["FAQs", "Refund", "Privacy Policy", "Report", "DMCA"] },
  {
    title: "Information",
    items: ["About Us", "Our Services", "Pricing Plan", "Vendor Shop", "Affiliate", "Stores"],
  },
  { title: "Services", items: ["Products", "Payment", "Discount", "Promotions", "Gifts"] },
];
function Footer() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <footer className="mt-20">
      <div className="max-w-7xl mx-auto px-4 lg:px-8">
        <div className="bg-navy text-navy-foreground rounded-3xl px-8 md:px-12 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-3xl font-bold">
              Our <span className="text-primary">Newsletter</span>
            </h3>
            <p className="text-sm opacity-70 mt-1">
              Get updates by subscribe our weekly newsletter
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
              setEmail("");
            }}
            className="flex items-center gap-2 bg-white/10 rounded-full p-1.5 w-full md:w-auto md:min-w-[440px]"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email ..."
              className="bg-transparent outline-none flex-1 px-4 py-2.5 text-sm placeholder:text-white/50"
            />
            <button className="bg-primary hover:bg-primary/90 text-primary-foreground px-6 py-2.5 rounded-full text-sm font-medium transition">
              {sent ? "Subscribed ✓" : "Subscribe"}
            </button>
          </form>
        </div>
      </div>

      <div className="bg-accent/40 mt-[-40px] pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
          <div className="col-span-2 lg:col-span-2">
            <img src={logo} alt="Xtra Gadgets" className="h-9 w-auto" />
            <div className="mt-6 text-sm space-y-1 text-foreground/80">
              <p className="font-semibold text-foreground">Our Address:</p>
              <p>Rue de la Liberté,</p>
              <p>Béjaïa, Algeria</p>
              <p className="pt-2 font-semibold text-foreground">Customer Support:</p>
              <p>+213 (0) 34 12 34 56</p>
            </div>
            <div className="flex gap-3 mt-5">
              {[Twitter, Instagram, Facebook].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="w-9 h-9 rounded-full bg-background flex items-center justify-center hover:bg-primary hover:text-primary-foreground transition"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold mb-4">{col.title}</h4>
              <ul className="space-y-2.5 text-sm text-foreground/70">
                {col.items.map((item) => (
                  <li key={item}>
                    <Link to="/pages" className="hover:text-primary transition">
                      › {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-7xl mx-auto px-4 lg:px-8 mt-10 pt-6 border-t border-foreground/10 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-muted-foreground">
          <p>Gadgets Shop © 2026 All Rights Reserved.</p>
          <div className="flex gap-2 opacity-70">
            {["CASH ON DELIVERY", "PAIEMENT À LA LIVRAISON"].map((p) => (
              <span key={p} className="px-2 py-1 bg-background rounded text-[10px] font-bold">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
export { Footer as default };
