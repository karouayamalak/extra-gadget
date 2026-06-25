import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Minus,
  Plus,
  ShoppingCart,
  Heart,
  Repeat2,
  Star,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Crown,
} from "lucide-react";
import { apiClient } from "@/lib/api/client";
import { useCart, useWishlist, useRecent } from "@/lib/store";
import { useAuth } from "@/lib/auth-store";
import ProductCard from "@/components/ProductCard";
import { cn, formatPrice } from "@/lib/utils";
const Route = createFileRoute("/product/$id")({
  loader: async ({ params }) => {
    try {
      const p = await apiClient.get(`/products/${params.id}`);
      return { product: p };
    } catch (err) {
      throw notFound();
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.product.name} — Xtra Gadgets` },
      { name: "description", content: loaderData?.product.description.slice(0, 160) },
      { property: "og:title", content: loaderData?.product.name },
      { property: "og:description", content: loaderData?.product.description.slice(0, 160) },
    ],
  }),
  notFoundComponent: () => <div className="p-20 text-center">Product not found</div>,
  component: ProductPage,
});
function ProductPage() {
  const { product } = Route.useLoaderData();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("description");
  const [related, setRelated] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loadingRelated, setLoadingRelated] = useState(true);
  const add = useCart((s) => s.add);
  const { has, toggle } = useWishlist();
  const { user } = useAuth();
  const pushRecent = useRecent((s) => s.push);
  const recentIds = useRecent((s) => s.ids);

  const isFidele = user?.clientType === "fidele";
  const activePrice = isFidele && product.fidelPrice ? product.fidelPrice : product.price;
  const showFidelBadge = isFidele && product.fidelPrice && product.fidelPrice < product.price;
  useEffect(() => {
    pushRecent(product.slug);
  }, [product.slug, pushRecent]);
  useEffect(() => {
    async function fetchRelated() {
      if (!product.category) return;
      const catSlug =
        typeof product.category === "object" ? product.category.slug : product.category;
      try {
        const data = await apiClient.get("/products", {
          params: { category: catSlug, limit: 4 },
        });
        setRelated(data.products.filter((p) => p._id !== product._id));
      } catch (err) {
        console.error("Failed to load related products:", err);
      } finally {
        setLoadingRelated(false);
      }
    }
    fetchRelated();
  }, [product]);
  useEffect(() => {
    async function fetchRecent() {
      const ids = recentIds.filter((id) => id !== product.slug).slice(0, 4);
      if (ids.length === 0) return;
      try {
        const prodPromises = ids.map((id) => apiClient.get(`/products/${id}`).catch(() => null));
        const prods = await Promise.all(prodPromises);
        setRecent(prods.filter(Boolean));
      } catch (err) {
        console.error("Failed to load recent products:", err);
      }
    }
    fetchRecent();
  }, [product.slug, recentIds]);
  const wished = has(product.slug);
  const tabs = ["description", "information", "reviews", "size guide", "faq", "shipping & returns"];
  const mainImage = product.images?.[0] || "";
  const productCategoryName =
    typeof product.category === "object" ? product.category.name : product.category;
  const handleAddToCart = () => {
    add(
      {
        id: product.slug,
        _id: product._id,
        name: product.name,
        category: productCategoryName,
        price: activePrice,
        originalPrice: showFidelBadge ? product.price : product.originalPrice,
        fidelPrice: product.fidelPrice,
        image: mainImage,
        rating: product.rating || 5,
        description: product.description,
        brand: product.brand,
        sku: product.sku || "",
        inStock: product.stock || 0,
        tags: product.tags || [],
      },
      qty,
    );
  };
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <nav className="text-sm text-muted-foreground mb-6">
        <Link to="/" className="hover:text-primary">
          Home
        </Link>{" "}
        ›{" "}
        <Link to="/shop" className="hover:text-primary">
          Products
        </Link>{" "}
        › <span className="text-foreground">{productCategoryName}</span>
      </nav>

      <div className="grid md:grid-cols-2 gap-10">
        <div className="bg-card border rounded-2xl p-8 flex items-center justify-center min-h-[420px]">
          <img src={mainImage} alt={product.name} className="max-h-96 object-contain rounded-xl" />
        </div>
        <div>
          <div className="flex justify-between items-start">
            <h1 className="text-3xl md:text-4xl font-bold text-primary">{product.name}</h1>
            <div className="flex gap-1.5">
              <button className="p-2 border rounded hover:bg-muted">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button className="p-2 border rounded hover:bg-muted">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3">
            <span className="font-semibold">{product.rating || 5}</span>
            <div className="flex gap-0.5">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "w-4 h-4",
                    i < Math.floor(product.rating || 5)
                      ? "fill-star text-star"
                      : "text-muted-foreground/30",
                  )}
                />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">
              ({product.reviewCount || 0} Reviews)
            </span>
          </div>
          <div className="mt-4 flex items-center gap-3 flex-wrap">
            {showFidelBadge && (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 px-3 py-1.5 rounded-full">
                <Crown className="w-3.5 h-3.5 text-amber-500" /> Fidèle Price — Special VIP Rate
              </span>
            )}
            <div className="flex items-baseline gap-3">
              {showFidelBadge ? (
                <>
                  <span className="text-xl text-muted-foreground line-through">
                    {formatPrice(product.price)}
                  </span>
                  <span className="text-3xl font-bold text-amber-600">
                    {formatPrice(activePrice)}
                  </span>
                </>
              ) : (
                <>
                  {product.originalPrice && (
                    <span className="text-xl text-muted-foreground line-through">
                      {formatPrice(product.originalPrice)}
                    </span>
                  )}
                  <span className="text-3xl font-bold">{formatPrice(activePrice)}</span>
                </>
              )}
            </div>
          </div>
          <p className="mt-5 text-sm text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <div className="mt-6 flex items-center gap-3">
            <div className="flex items-center border rounded-full">
              <button onClick={() => setQty(Math.max(1, qty - 1))} className="p-3 cursor-pointer">
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-10 text-center font-medium">{qty}</span>
              <button onClick={() => setQty(qty + 1)} className="p-3 cursor-pointer">
                <Plus className="w-4 h-4" />
              </button>
            </div>
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground rounded-full px-6 py-3 text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <ShoppingCart className="w-4 h-4" /> Add to cart
            </button>
            <button
              onClick={() => toggle(product.slug)}
              className={cn(
                "w-12 h-12 rounded-full border flex items-center justify-center cursor-pointer transition",
                wished && "bg-primary text-primary-foreground border-primary",
              )}
            >
              <Heart className="w-4 h-4" fill={wished ? "currentColor" : "none"} />
            </button>
            <button className="w-12 h-12 rounded-full border flex items-center justify-center">
              <Repeat2 className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-[100px_1fr] gap-y-2 text-sm border-t pt-6">
            <span className="text-muted-foreground">Brand</span>
            <span className="font-medium">{product.brand}</span>
            <span className="text-muted-foreground">SKU</span>
            <span className="font-medium">{product.sku || "N/A"}</span>
            <span className="text-muted-foreground">Status</span>
            <span className="font-medium text-primary">{product.stock || 0} In stock ✓</span>
            <span className="text-muted-foreground">Tags</span>
            <span className="font-medium">{product.tags?.join(", ") || "None"}</span>
            <span className="text-muted-foreground">Categories</span>
            <span className="font-medium">{productCategoryName}</span>
          </div>

          <ul className="mt-6 space-y-2 text-sm">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-primary" /> Free shipping on all orders over 15 000 DA
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-primary" /> 14 days easy refund & returns
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-primary" /> Product taxes and customs duties included
            </li>
          </ul>
        </div>
      </div>

      {}
      <div className="mt-16 border-b flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "px-5 py-3 text-sm font-medium capitalize border-b-2 -mb-px transition cursor-pointer",
              tab === t
                ? "text-primary border-primary"
                : "border-transparent text-muted-foreground hover:text-foreground",
            )}
          >
            {t}
          </button>
        ))}
      </div>
      <div className="py-8 space-y-5 text-sm text-muted-foreground leading-relaxed">
        {tab === "description" && (
          <>
            <h3 className="font-semibold text-foreground text-lg">Detailed Description</h3>
            <p>{product.description}</p>
            {product.specs && product.specs.length > 0 && (
              <div className="mt-6">
                <h4 className="font-semibold text-foreground text-base mb-3">Specifications</h4>
                <div className="border rounded-2xl overflow-hidden max-w-xl">
                  {product.specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className={cn(
                        "grid grid-cols-2 px-4 py-3 text-sm",
                        idx % 2 === 0 ? "bg-accent/20" : "bg-card",
                      )}
                    >
                      <span className="font-medium text-foreground">{spec.key}</span>
                      <span>{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
        {tab === "information" && (
          <p>
            Brand: {product.brand}. SKU: {product.sku || "N/A"}. Weight & dimensions may vary by
            item type.
          </p>
        )}
        {tab === "reviews" && (
          <div className="space-y-4">
            <p className="font-medium text-foreground">
              Customer Reviews ({product.reviewCount || 0})
            </p>
            {product.reviewCount > 0 ? (
              <div className="border p-5 rounded-2xl bg-card">
                <div className="flex gap-1 mb-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-star text-star" />
                  ))}
                </div>
                <p className="text-foreground font-semibold">Excellent product!</p>
                <p className="text-xs text-muted-foreground mt-1">Reviewed by verified buyer</p>
                <p className="mt-3 text-sm">
                  Extremely satisfied with the build quality and performance. Worth every penny!
                </p>
              </div>
            ) : (
              <p>No reviews yet. Be the first to review this product!</p>
            )}
          </div>
        )}
        {tab === "size guide" && <p>Please refer to manufacturer guide for specific dimensions.</p>}
        {tab === "faq" && (
          <p>
            Q: Is it covered under warranty? A: Yes, 1 year manufacturer warranty is standard on all
            premium gadgets.
          </p>
        )}
        {tab === "shipping & returns" && (
          <p>Free shipping over 15 000 DA. 14 days easy return policy on all unopened devices.</p>
        )}
      </div>

      {loadingRelated ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : related.length > 0 ? (
        <section className="mt-12">
          <h2 className="font-semibold mb-5 text-xl text-navy">Related products</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
            {related.map((p) => (
              <ProductCard
                key={p._id || p.id}
                product={{ ...p, id: p.slug, image: p.images?.[0] }}
              />
            ))}
          </div>
        </section>
      ) : null}

      {recent.length > 0 && (
        <section className="mt-12">
          <h2 className="font-semibold mb-5 text-xl text-navy">Recently viewed products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {recent.map((p) => (
              <ProductCard
                key={p._id || p.id}
                product={{ ...p, id: p.slug, image: p.images?.[0] }}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
export { Route };
