import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api/client";
import { Loader2 } from "lucide-react";
const Route = createFileRoute("/categories")({
  head: () => ({
    meta: [
      { title: "Categories — Xtra Gadgets" },
      { name: "description", content: "Browse products by category at Xtra Gadgets." },
    ],
  }),
  component: Categories,
});
function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function fetchCategories() {
      try {
        const catData = await apiClient.get("/categories");
        setCategories(catData);
      } catch (err) {
        console.error("Failed to load categories:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchCategories();
  }, []);
  if (loading) {
    return (
      <div className="flex-grow flex items-center justify-center py-32">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="bg-accent/40 rounded-2xl px-6 py-8 mb-10">
        <h1 className="text-3xl font-bold">Categories</h1>
        <p className="text-sm text-muted-foreground mt-1">
          <Link to="/" className="hover:text-primary transition">
            Home
          </Link>{" "}
          › Categories
        </p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((c) => {
          return (
            <Link
              key={c.slug}
              to="/shop"
              search={{ category: c.slug }}
              className="group bg-card border rounded-2xl p-6 text-center hover:shadow-xl transition"
            >
              <div className="aspect-square flex items-center justify-center mb-4 overflow-hidden rounded-xl bg-accent/20 p-2">
                <img
                  src={c.image || "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=150"}
                  alt={c.name}
                  className="max-h-full max-w-full object-contain group-hover:scale-105 transition"
                  loading="lazy"
                />
              </div>
              <h3 className="font-semibold group-hover:text-primary transition">{c.name}</h3>
              <p className="text-xs text-muted-foreground mt-1">{c.productCount || 0} products</p>
              <span className="mt-4 inline-block bg-primary text-primary-foreground px-5 py-2 rounded-full text-xs font-medium">
                Explore Now
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
export { Route };
