import { Link } from "@tanstack/react-router";
import {
  Search,
  Heart,
  ShoppingBag,
  Menu,
  X,
  ChevronRight,
  User,
  LogOut,
  LayoutDashboard,
  Watch,
  Headphones as HeadphonesIcon,
  Smartphone,
  Laptop,
  Gamepad,
  Tablet,
} from "lucide-react";
import { useState } from "react";
import logo from "@/assets/logo.png";
import headphones from "@/assets/headphones.png";
import { useCart, useWishlist } from "@/lib/store";
import { useAuth } from "@/lib/auth-store";
const shopMenu = {
  columns: [
    {
      title: "Shop by Brand",
      items: [
        { label: "Apple" },
        { label: "Sony" },
        { label: "Samsung" },
        { label: "Canon" },
        { label: "Huawei" },
      ],
    },
    {
      title: "Shop by Price",
      items: [
        { label: "Under 10 000 DA" },
        { label: "10 000 DA - 30 000 DA" },
        { label: "30 000 DA - 80 000 DA" },
        { label: "80 000 DA - 150 000 DA" },
        { label: "Over 150 000 DA" },
      ],
    },
    {
      title: "Categories",
      items: [
        { label: "Headphones" },
        { label: "Smart Phones" },
        { label: "Laptops" },
        { label: "Smart Watches" },
        { label: "Tablets" },
      ],
    },
    {
      title: "Shop by Color",
      items: [
        { label: "Black", swatch: "#000" },
        { label: "Silver", swatch: "#c0c0c0" },
        { label: "White", swatch: "#fff" },
        { label: "Red", swatch: "#e63946" },
        { label: "Blue", swatch: "#1d4ed8" },
      ],
    },
    { title: "Shop by Gender", items: [{ label: "Her" }, { label: "Him" }, { label: "Gift" }] },
  ],
  promo: { title: "12.12 SALE", subtitle: "DISCOUNT 70% OFF", image: headphones },
};
const categoriesGrid = [
  { label: "Smart Watches", icon: Watch },
  { label: "Headphones", icon: HeadphonesIcon },
  { label: "Smart Phones", icon: Smartphone },
  { label: "Laptops", icon: Laptop },
  { label: "Gaming Console", icon: Gamepad },
  { label: "Tablets", icon: Tablet },
];
const quickFindMenu = {
  categories: ["Smart Watches", "Smart Phones", "Tablets", "Headphones", "Custom", "More"],
  tags: ["5G", "wifi", "Game", "combo", "Silver", "white"],
};
function Header() {
  const cartCount = useCart((s) => s.items.reduce((a, b) => a + b.qty, 0));
  const wishCount = useWishlist((s) => s.ids.length);
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(null);
  const { user, logout } = useAuth();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navItems = [
    { label: "Home", to: "/" },
    { label: "Shop", to: "/shop", menu: <ShopMega /> },
    { label: "Categories", to: "/categories", menu: <CategoriesMega /> },
    { label: "Quick find", to: "/quick-find", menu: <QuickFindMega /> },
    { label: "Pages", to: "/pages" },
  ];
  return (
    <>
      <div className="bg-navy text-navy-foreground text-xs py-2 px-4 text-center">
        <span className="opacity-80">Limited time offer, </span>
        <span className="font-medium">Buy XTRA WordPress theme only 3 900 DA</span>
      </div>
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-20 flex items-center justify-between gap-6">
          <Link to="/" className="shrink-0">
            <img src={logo} alt="Xtra Gadgets" className="h-9 w-auto" />
          </Link>

          <nav className="hidden lg:flex items-center gap-8" onMouseLeave={() => setHovered(null)}>
            {navItems.map((item) => (
              <div key={item.to} className="relative" onMouseEnter={() => setHovered(item.label)}>
                <Link
                  to={item.to}
                  className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors relative py-2 flex items-center"
                  activeProps={{ className: "text-primary font-semibold" }}
                  activeOptions={{ exact: item.to === "/" }}
                >
                  {item.label}
                  {hovered === item.label && item.menu && (
                    <span className="absolute -bottom-0.5 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </Link>
              </div>
            ))}
          </nav>

          <div className="hidden md:flex items-center bg-muted rounded-full px-5 py-3 flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted-foreground mr-3" />
            <input
              placeholder="Search ..."
              className="bg-transparent outline-none flex-1 text-sm placeholder:text-muted-foreground"
            />
          </div>

          <div className="flex items-center gap-3">
            <Link to="/cart" className="relative p-2.5 rounded-full hover:bg-muted">
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 bg-primary text-primary-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {cartCount}
              </span>
            </Link>
            <Link to="/wishlist" className="relative p-2.5 rounded-full hover:bg-muted">
              <Heart className="w-5 h-5" />
              <span className="absolute -top-0.5 -right-0.5 bg-destructive text-destructive-foreground text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {wishCount}
              </span>
            </Link>

            {}
            <div className="relative">
              {user ? (
                <div onMouseLeave={() => setUserMenuOpen(false)}>
                  <button
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    className="flex items-center gap-1.5 p-2 rounded-full hover:bg-muted font-medium text-sm text-accent-foreground cursor-pointer outline-none"
                  >
                    {user.avatar ? (
                      <img
                        src={user.avatar}
                        alt={user.name}
                        className="w-8 h-8 rounded-full object-cover shadow-inner border border-primary/25"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xs uppercase shadow-inner">
                        {user.name.charAt(0)}
                      </div>
                    )}
                    <span className="hidden md:inline max-w-[80px] truncate">{user.name}</span>
                  </button>
                  {userMenuOpen && (
                    <div className="absolute right-0 mt-2 w-48 bg-card border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                      <div className="px-4 py-2 border-b text-xs text-muted-foreground truncate">
                        Signed in as <br />
                        <strong className="text-foreground">{user.email}</strong>
                      </div>
                      <Link
                        to="/orders"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-foreground/80 hover:bg-muted hover:text-primary transition"
                      >
                        <ShoppingBag className="w-4 h-4" /> My Orders
                      </Link>
                      {user.role === "admin" && (
                        <Link
                          to="/admin"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 text-sm text-foreground/80 hover:bg-muted hover:text-primary font-semibold text-primary transition"
                        >
                          <LayoutDashboard className="w-4 h-4" /> Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={() => {
                          setUserMenuOpen(false);
                          logout();
                        }}
                        className="w-full text-left flex items-center gap-2 px-4 py-2 text-sm text-destructive hover:bg-muted transition cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  to="/login"
                  className="bg-primary hover:bg-primary/95 text-primary-foreground text-xs font-semibold px-4 py-2 rounded-full transition shadow-md shadow-primary/10 inline-flex items-center gap-1.5"
                >
                  <User className="w-3.5 h-3.5" /> Sign In
                </Link>
              )}
            </div>

            <button
              onClick={() => setOpen(!open)}
              className="lg:hidden p-2 rounded-full hover:bg-muted"
            >
              {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {}
        {hovered && navItems.find((n) => n.label === hovered)?.menu && (
          <div
            className="hidden lg:block absolute left-0 right-0 top-full bg-background border-t shadow-xl animate-in fade-in slide-in-from-top-2 duration-200"
            onMouseEnter={() => setHovered(hovered)}
            onMouseLeave={() => setHovered(null)}
          >
            <div className="max-w-7xl mx-auto px-8 py-8">
              {navItems.find((n) => n.label === hovered)?.menu}
            </div>
          </div>
        )}

        {open && (
          <div className="lg:hidden border-t bg-background">
            <nav className="px-4 py-4 flex flex-col gap-1">
              {navItems.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="px-3 py-2.5 rounded-lg hover:bg-muted text-sm font-medium"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </header>
    </>
  );
}
function ShopMega() {
  return (
    <div className="grid grid-cols-6 gap-8">
      {shopMenu.columns.map((col) => (
        <div key={col.title}>
          <h4 className="text-base font-bold text-accent mb-5">{col.title}</h4>
          <ul className="space-y-3">
            {col.items.map((it) => (
              <li key={it.label}>
                <Link
                  to="/shop"
                  className="flex items-center gap-2 text-sm text-foreground/80 hover:text-primary group"
                >
                  <ChevronRight className="w-3.5 h-3.5 text-primary opacity-70 group-hover:translate-x-0.5 transition" />
                  {it.swatch && (
                    <span
                      className="w-4 h-4 rounded-full border border-border"
                      style={{ background: it.swatch }}
                    />
                  )}
                  {it.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {shopMenu.promo && (
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-primary/10 to-accent/10 p-5 flex flex-col justify-between min-h-[240px]">
          <div>
            <p className="text-xs font-semibold text-primary">LIMITED OFFER</p>
            <p className="text-2xl font-extrabold text-accent leading-tight mt-1">12.12 SALE</p>
            <p className="text-[11px] font-semibold text-foreground/70 mt-1">DISCOUNT 70% OFF</p>
          </div>
          <img src={shopMenu.promo.image} alt="promo" className="w-full h-24 object-contain" />
          <button className="mt-2 bg-primary text-primary-foreground text-xs font-semibold py-2 rounded-full hover:opacity-90">
            SHOP NOW
          </button>
        </div>
      )}
    </div>
  );
}
function CategoriesMega() {
  return (
    <div className="grid grid-cols-6 gap-5">
      {categoriesGrid.map((c) => (
        <Link
          key={c.label}
          to="/categories"
          className="bg-card border rounded-2xl p-5 flex flex-col items-center text-center hover:shadow-lg hover:-translate-y-1 transition group"
        >
          <div className="mb-3 group-hover:scale-110 transition text-primary">
            <c.icon className="w-12 h-12 stroke-[1.5]" />
          </div>
          <p className="font-bold text-accent text-sm mb-3">{c.label}</p>
          <span className="bg-primary text-primary-foreground text-xs font-semibold px-4 py-1.5 rounded-full">
            Explore Now
          </span>
        </Link>
      ))}
    </div>
  );
}
function QuickFindMega() {
  return (
    <div className="grid grid-cols-2 gap-12 max-w-2xl mx-auto">
      <div>
        <h4 className="text-base font-bold text-accent mb-5">Categories</h4>
        <ul className="space-y-3">
          {quickFindMenu.categories.map((c) => (
            <li key={c}>
              <Link
                to="/quick-find"
                className="text-sm font-medium text-foreground/80 hover:text-primary"
              >
                {c}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h4 className="text-base font-bold text-accent mb-5">Tags</h4>
        <ul className="space-y-3">
          {quickFindMenu.tags.map((t) => (
            <li key={t}>
              <Link
                to="/quick-find"
                className="text-sm font-medium text-foreground/80 hover:text-primary"
              >
                {t}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
export { Header as default };
