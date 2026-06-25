import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ChevronRight,
  ArrowRight,
  Loader2,
  Truck,
  ShieldCheck,
  RotateCcw,
  Headset,
  Smartphone,
  Laptop,
  Headphones,
  Watch,
  Gamepad2,
  Tablet,
  Camera,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import iphone from "@/assets/iphone14pro.png";
import vrMan from "@/assets/vr-man.jpg";
import ipad from "@/assets/ipad.png";
import appleWatch from "@/assets/apple-watch.png";
import headphones from "@/assets/headphones.png";
import laptop from "@/assets/laptop.png";
import smartwatch from "@/assets/smartwatch.png";
import news1 from "@/assets/news1.jpg";
import news2 from "@/assets/news2.jpg";
import news3 from "@/assets/news3.jpg";
import { apiClient } from "@/lib/api/client";
import * as LucideIcons from "lucide-react";
import { formatPrice } from "@/lib/utils";

function renderCategoryIcon(iconName, className = "w-6 h-6") {
  const emojiMap = {
    "📦": "Package",
    "📱": "Smartphone",
    "💻": "Laptop",
    "🎧": "Headphones",
    "🎮": "Gamepad2",
    "🖥️": "Monitor",
    "⌨️": "Keyboard",
    "🖱️": "Mouse",
    "📷": "Camera",
    "📺": "Tv",
    "⌚": "Watch",
    "🔌": "Plug",
    "🔋": "Battery",
    "🛡️": "Shield",
    "🎵": "Music",
    "📲": "Tablet",
    "⚡": "Zap",
    "📋": "Tablet",
  };
  const name = emojiMap[iconName] || iconName || "Package";
  const IconComp = LucideIcons[name] || LucideIcons.Package;
  return <IconComp className={className} />;
}

const FALLBACK_CATS = [
  { name: "Smart Phones", slug: "smart-phones", Icon: Smartphone, color: "#0088ff", bg: "#e8f3ff" },
  { name: "Laptops", slug: "laptops", Icon: Laptop, color: "#022554", bg: "#e8edf5" },
  { name: "Headphones", slug: "headphones", Icon: Headphones, color: "#8b5cf6", bg: "#f0ebff" },
  { name: "Smart Watches", slug: "smart-watches", Icon: Watch, color: "#10b981", bg: "#e6f9f4" },
  { name: "Gaming", slug: "gaming", Icon: Gamepad2, color: "#ef4444", bg: "#fef0f0" },
  { name: "Tablets", slug: "tablets", Icon: Tablet, color: "#f59e0b", bg: "#fef9eb" },
  { name: "Cameras", slug: "cameras", Icon: Camera, color: "#ec4899", bg: "#fdf0f7" },
];

function Countdown() {
  const [time, setTime] = useState({ h: 11, m: 6, s: 55 });
  useEffect(() => {
    const t = setInterval(() => {
      setTime(({ h, m, s }) => {
        if (s > 0) return { h, m, s: s - 1 };
        if (m > 0) return { h, m: m - 1, s: 59 };
        if (h > 0) return { h: h - 1, m: 59, s: 59 };
        return { h: 23, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="flex items-center gap-2">
      {[
        { l: "Hrs", v: time.h },
        { l: "Min", v: time.m },
        { l: "Sec", v: time.s },
      ].map((x, i) => (
        <div key={x.l} className="flex items-center gap-2">
          <div className="bg-navy text-white rounded-xl px-3 py-2 text-center min-w-[52px]">
            <div className="text-xl font-extrabold tabular-nums">
              {String(x.v).padStart(2, "0")}
            </div>
            <div className="text-[9px] uppercase tracking-widest opacity-60">{x.l}</div>
          </div>
          {i < 2 && <span className="text-lg font-bold text-muted-foreground">:</span>}
        </div>
      ))}
    </div>
  );
}

const SLIDES = [
  {
    tag: "New arrival",
    title: "Best Collection\nHeadphones",
    sub: "Noise cancelling, Hi-Res Audio, and rich deep bass you can feel — experience music the way it was meant to be heard.",
    img: headphones,
    cta: { label: "Shop Now", to: "/shop", search: { category: "headphones" } },
    bg: "from-[#f8faff] to-[#eef4ff]",
    accent: "#0088ff",
  },
  {
    tag: "Hot deal",
    title: "Flagship\niPhone 14 Pro",
    sub: "The most advanced iPhone yet. Dynamic Island, Always-On display, and the A16 Bionic chip.",
    img: iphone,
    cta: { label: "Shop Now", to: "/shop", search: { category: "smart-phones" } },
    bg: "from-[#f5f0ff] to-[#ede8ff]",
    accent: "#8b5cf6",
  },
  {
    tag: "Premium",
    title: "Apple Watch\nUltra 2",
    sub: "The most rugged and capable Apple Watch ever. Built for adventure, endurance, and exploration.",
    img: appleWatch,
    cta: { label: "Shop Now", to: "/shop", search: { category: "smart-watches" } },
    bg: "from-[#f0faf5] to-[#e6f9f0]",
    accent: "#10b981",
  },
];

const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Xtra Gadgets — Best Devices at Lowest Prices" },
      {
        name: "description",
        content:
          "Shop premium smartphones, laptops, headphones, gaming consoles and more at Xtra Gadgets — best prices in Algeria.",
      },
      { property: "og:title", content: "Xtra Gadgets" },
    ],
  }),
  component: Home,
});

function Home() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    async function load() {
      try {
        const [pd, cd] = await Promise.all([
          apiClient.get("/products?limit=12"),
          apiClient.get("/categories"),
        ]);
        setProducts(pd.products);
        setCategories(cd);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, []);

  const displayCats = FALLBACK_CATS.map((fc) => {
    const db = categories.find(
      (c) => c.slug === fc.slug || c.name.toLowerCase() === fc.name.toLowerCase(),
    );
    return db ? { ...fc, dbSlug: db.slug } : fc;
  });

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-32">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="mt-3 text-sm text-muted-foreground">Loading store...</p>
      </div>
    );
  }

  const s = SLIDES[slide];

  return (
    <div className="bg-white">
      {}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
        <div className={`bg-gradient-to-br ${s.bg} rounded-3xl overflow-hidden`}>
          <div className="grid md:grid-cols-2 gap-0 min-h-[420px] items-center px-8 md:px-16 py-10 md:py-14">
            {}
            <div className="relative z-10 order-2 md:order-1">
              <span
                className="text-xs font-bold uppercase tracking-widest px-3 py-1.5 rounded-full inline-block mb-5"
                style={{ color: s.accent, background: s.accent + "18" }}
              >
                {s.tag}
              </span>
              <h1 className="text-4xl md:text-5xl xl:text-6xl font-extrabold text-navy leading-[1.1] whitespace-pre-line">
                {s.title}
              </h1>
              <p className="mt-5 text-sm md:text-base text-slate-500 max-w-[380px] leading-relaxed">
                {s.sub}
              </p>
              <div className="mt-8 flex items-center gap-4 flex-wrap">
                <Link
                  to={s.cta.to}
                  search={s.cta.search}
                  className="text-white rounded-full px-7 py-3.5 text-sm font-bold inline-flex items-center gap-2 shadow-lg transition hover:scale-105 hover:opacity-90"
                  style={{ background: s.accent, boxShadow: `0 8px 24px ${s.accent}44` }}
                >
                  {s.cta.label} <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop"
                  className="text-sm font-semibold text-navy hover:text-primary flex items-center gap-1 transition"
                >
                  View all deals <ChevronRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {}
              <div className="mt-10 flex gap-2">
                {SLIDES.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setSlide(i)}
                    className="h-2 rounded-full transition-all duration-300 cursor-pointer"
                    style={{
                      width: i === slide ? "28px" : "8px",
                      background: i === slide ? s.accent : "#cbd5e1",
                    }}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            </div>

            {}
            <div className="relative order-1 md:order-2 flex items-center justify-center h-64 md:h-[380px]">
              <div
                className="absolute w-64 h-64 rounded-full blur-3xl opacity-30"
                style={{ background: s.accent }}
              />
              <img
                key={slide}
                src={s.img}
                alt={s.title}
                className="relative z-10 max-h-full max-w-full object-contain drop-shadow-2xl animate-in zoom-in-95 fade-in duration-500"
                width={400}
              />
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
        <div className="grid grid-cols-4 sm:grid-cols-7 gap-4 md:gap-6">
          {displayCats.map((cat) => (
            <Link
              key={cat.slug}
              to="/shop"
              search={{ category: cat.dbSlug || cat.slug }}
              className="group flex flex-col items-center gap-2.5 text-center"
            >
              <div
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:shadow-xl"
                style={{ background: cat.bg }}
              >
                <cat.Icon
                  className="w-7 h-7 sm:w-9 sm:h-9 transition-colors"
                  style={{ color: cat.color }}
                />
              </div>
              <p className="text-xs sm:text-sm font-semibold text-navy group-hover:text-primary transition-colors leading-tight">
                {cat.name}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-10 grid md:grid-cols-2 gap-6">
        {}
        <div className="relative bg-[#0088ff] text-white rounded-3xl overflow-hidden min-h-[200px]">
          <div className="absolute -right-10 -bottom-10 w-40 h-40 rounded-full bg-white/10 blur-2xl" />
          <div className="grid grid-cols-2 items-center h-full p-8">
            <div className="relative z-10">
              <p className="text-xs uppercase tracking-widest opacity-70 font-semibold">Tablets</p>
              <h3 className="text-3xl font-extrabold mt-2 leading-tight">
                Apple
                <br />
                iPad Air
              </h3>
              <p className="text-xs opacity-80 mt-2 leading-relaxed max-w-[180px]">
                Light, thin, and powerful for creators and students.
              </p>
              <Link
                to="/shop"
                search={{ category: "tablets" }}
                className="mt-5 inline-block bg-white text-[#0088ff] px-5 py-2.5 rounded-full text-xs font-bold hover:bg-white/90 transition hover:scale-105 shadow-md"
              >
                Buy Now
              </Link>
            </div>
            <div className="flex items-end justify-center h-44">
              <img
                src={ipad}
                alt="iPad Air"
                className="max-h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
          </div>
        </div>

        {}
        <div className="relative bg-navy text-white rounded-3xl overflow-hidden min-h-[200px]">
          <div className="absolute -left-10 -top-10 w-48 h-48 rounded-full bg-[#0088ff]/20 blur-3xl" />
          <div className="grid grid-cols-2 items-center h-full p-8">
            <div className="relative z-10">
              <p className="text-xs uppercase tracking-widest opacity-70 font-semibold">Watches</p>
              <h3 className="text-3xl font-extrabold mt-2 leading-tight">
                Apple
                <br />
                Watch Ultra
              </h3>
              <p className="text-xs opacity-80 mt-2 leading-relaxed max-w-[180px]">
                Track workouts and stay connected all day long.
              </p>
              <Link
                to="/shop"
                search={{ category: "smart-watches" }}
                className="mt-5 inline-block bg-[#0088ff] text-white px-5 py-2.5 rounded-full text-xs font-bold hover:bg-[#0070d8] transition hover:scale-105 shadow-md shadow-blue-500/30"
              >
                Buy Now
              </Link>
            </div>
            <div className="flex items-end justify-center h-44">
              <img
                src={appleWatch}
                alt="Apple Watch"
                className="max-h-full object-contain drop-shadow-2xl hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl md:text-3xl font-extrabold text-navy">
            Featured <span className="text-[#0088ff]">Products</span>
          </h2>
          <Link
            to="/shop"
            className="text-sm font-semibold text-[#0088ff] hover:text-navy flex items-center gap-1 transition"
          >
            See All <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {products.slice(0, 8).map((p) => (
              <ProductCard
                key={p._id || p.id}
                product={{ ...p, id: p.slug, image: p.images?.[0] }}
              />
            ))}
          </div>
        ) : (
          <div className="border-2 border-dashed rounded-3xl py-20 text-center text-muted-foreground">
            <p className="font-medium">No products yet — add some from the admin panel.</p>
          </div>
        )}

        <div className="flex justify-center mt-10">
          <Link
            to="/shop"
            className="bg-[#0088ff] hover:bg-[#0070d8] text-white rounded-full px-8 py-3.5 text-sm font-bold inline-flex items-center gap-2 shadow-lg shadow-blue-500/20 transition hover:scale-105"
          >
            View All Products <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-20">
        <div className="bg-gradient-to-br from-slate-50 to-blue-50 border rounded-3xl overflow-hidden">
          <div className="grid md:grid-cols-2 gap-0 items-center">
            {}
            <div className="p-10 md:p-14">
              <span className="inline-block bg-[#0088ff] text-white text-[10px] tracking-widest uppercase font-bold px-3 py-1.5 rounded mb-5">
                🔥 Deal of the Day
              </span>
              <h2 className="text-3xl md:text-5xl font-extrabold text-navy leading-tight">
                Get Virtual Reality
                <br />
                <span className="text-[#0088ff]">with 30% off</span>
              </h2>
              <p className="mt-4 text-sm text-slate-500 max-w-md leading-relaxed">
                Step into high-fidelity gaming with our virtual reality headsets. Immerse yourself
                in breathtaking 3D worlds, responsive tracking, and stunning visuals.
              </p>
              <div className="mt-8 flex items-center gap-6 flex-wrap">
                <Link
                  to="/shop"
                  search={{ category: "gaming" }}
                  className="bg-[#022554] text-white rounded-full px-7 py-3.5 text-sm font-bold inline-flex items-center gap-2 hover:bg-[#0088ff] transition hover:scale-105 shadow-lg"
                >
                  Get 30% Off Now
                </Link>
                <div>
                  <p className="text-[10px] uppercase tracking-widest text-slate-400 mb-2 font-semibold">
                    Offer ends in
                  </p>
                  <Countdown />
                </div>
              </div>
            </div>

            {}
            <div className="relative overflow-hidden h-72 md:h-full min-h-[300px]">
              <div className="absolute inset-0 flex items-center justify-center p-8">
                <div className="absolute w-64 h-64 rounded-full bg-[#0088ff]/15 blur-3xl" />
                <img
                  src={vrMan}
                  alt="VR Gaming"
                  className="relative rounded-full w-full max-w-sm aspect-square object-cover hover:scale-105 transition-transform duration-500 shadow-2xl ring-4 ring-[#0088ff]/20"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              Icon: Truck,
              title: "Free Delivery",
              sub: "Orders over 5 000 DA",
              color: "#0088ff",
              bg: "#e8f3ff",
            },
            {
              Icon: ShieldCheck,
              title: "Warranty",
              sub: "2-year brand warranty",
              color: "#10b981",
              bg: "#e6f9f4",
            },
            {
              Icon: RotateCcw,
              title: "Easy Returns",
              sub: "14-day return policy",
              color: "#f59e0b",
              bg: "#fef9eb",
            },
            {
              Icon: Headset,
              title: "24/7 Support",
              sub: "Dedicated care team",
              color: "#8b5cf6",
              bg: "#f0ebff",
            },
          ].map((b) => (
            <div
              key={b.title}
              className="bg-white border rounded-2xl px-5 py-4 flex items-center gap-4 shadow-sm hover:shadow-md transition"
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0"
                style={{ background: b.bg }}
              >
                <b.Icon className="w-6 h-6" style={{ color: b.color }} />
              </div>
              <div>
                <p className="text-sm font-bold text-navy">{b.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{b.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pb-20">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-navy">
              Latest <span className="text-[#0088ff]">News</span>
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Get acquainted with the latest tech & gadgets
            </p>
          </div>
          <Link
            to="/pages"
            className="text-sm font-semibold border rounded-full px-4 py-2 hover:bg-slate-50 transition text-navy flex items-center gap-1"
          >
            All News <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              img: news1,
              cat: "Mobile",
              title: "Why the iPhone 16 Pro is a Game Changer for Mobile Gaming",
              date: "June 2026",
            },
            {
              img: news2,
              cat: "Audio",
              title: "Top 5 High-Performance Audio Gear for Audio Enthusiasts",
              date: "June 2026",
            },
            {
              img: news3,
              cat: "Laptops",
              title: "How to Choose the Perfect Gaming Laptop: A Complete Guide",
              date: "June 2026",
            },
          ].map((n) => (
            <article key={n.title} className="group cursor-pointer">
              <div className="rounded-2xl overflow-hidden aspect-[4/3]">
                <img
                  src={n.img}
                  alt={n.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  loading="lazy"
                />
              </div>
              <div className="mt-4 px-1">
                <span
                  className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full"
                  style={{ color: "#0088ff", background: "#e8f3ff" }}
                >
                  {n.cat}
                </span>
                <h3 className="mt-2.5 font-bold text-base text-navy group-hover:text-[#0088ff] transition leading-snug line-clamp-2">
                  {n.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1.5 font-medium">{n.date}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}

export { Route };
