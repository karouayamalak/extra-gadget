import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import ProductCard from "@/components/ProductCard";
import { apiClient } from "@/lib/api/client";
import { Loader2 } from "lucide-react";

const Route = createFileRoute("/quick-find")({
  head: () => ({
    meta: [
      { title: "Quick Find — Xtra Gadgets" },
      { name: "description", content: "Quickly find products by category or tag." },
    ],
  }),
  component: QuickFind,
});

function QuickFind() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tag, setTag] = useState(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        const data = await apiClient.get("/products");
        const mapped = (data.products || []).map((p) => ({
          ...p,
          id: p.slug,
          image: p.images?.[0],
        }));
        setProducts(mapped);
      } catch (err) {
        console.error("Failed to load products in QuickFind:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const allTags = useMemo(() => {
    return Array.from(new Set(products.flatMap((p) => p.tags || [])));
  }, [products]);

  const filtered = tag ? products.filter((p) => p.tags?.includes(tag)) : products;

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="bg-accent/40 rounded-2xl px-6 py-8 mb-8">
        <h1 className="text-3xl font-bold">Quick Find</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Filter by tag to find what you need fast.
        </p>
      </div>
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="flex gap-2 flex-wrap mb-8">
            <button
              onClick={() => setTag(null)}
              className={`px-4 py-2 rounded-full text-sm border cursor-pointer ${!tag ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`}
            >
              All
            </button>
            {allTags.map((t) => (
              <button
                key={t}
                onClick={() => setTag(t)}
                className={`px-4 py-2 rounded-full text-sm border cursor-pointer ${tag === t ? "bg-primary text-primary-foreground border-primary" : "hover:bg-accent"}`}
              >
                {t}
              </button>
            ))}
          </div>
          {filtered.length === 0 ? (
            <div className="text-center py-20 border rounded-2xl bg-card">
              <p className="text-muted-foreground font-medium">No products found for this tag.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {filtered.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export { Route };
