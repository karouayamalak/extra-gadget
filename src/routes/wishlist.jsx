import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Loader2 } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { useWishlist } from "@/lib/store";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api/client";

const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — Xtra Gadgets" },
      { name: "description", content: "Your saved products." },
    ],
  }),
  component: Wishlist,
});

function Wishlist() {
  const ids = useWishlist((s) => s.ids);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWishlist() {
      if (ids.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const promises = ids.map((id) =>
          apiClient.get(`/products/${id}`).catch((err) => {
            console.error(`Failed to load product ${id}:`, err);
            return null;
          }),
        );
        const results = await Promise.all(promises);
        const mapped = results.filter(Boolean).map((p) => ({
          ...p,
          id: p.slug,
          image: p.images?.[0],
        }));
        setItems(mapped);
      } catch (err) {
        console.error("Failed to load wishlist:", err);
      } finally {
        setLoading(false);
      }
    }
    loadWishlist();
  }, [ids]);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="bg-accent/40 rounded-2xl px-6 py-8 mb-8">
        <h1 className="text-3xl font-bold">Wishlist</h1>
        <p className="text-sm text-muted-foreground mt-1">Home › Wishlist</p>
      </div>
      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : items.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="w-16 h-16 mx-auto text-muted-foreground/40" />
          <p className="mt-4 text-muted-foreground">No items in your wishlist.</p>
          <Link
            to="/shop"
            className="mt-6 inline-block bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm font-medium"
          >
            Browse products
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}

export { Route };
