import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import ProductCard from "@/components/ProductCard";
import { useState, useEffect } from "react";
import { apiClient } from "@/lib/api/client";
import { z } from "zod";
import { Loader2 } from "lucide-react";
const shopSearchSchema = z.object({
  category: z.string().optional(),
  search: z.string().optional(),
});
const Route = createFileRoute("/shop")({
  validateSearch: (search) => shopSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "Shop — Xtra Gadgets" },
      { name: "description", content: "Browse our full collection of gadgets and electronics." },
    ],
  }),
  component: Shop,
});
function Shop() {
  const { category: searchCat, search: searchQuery } = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const [sort, setSort] = useState("default");
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function loadCategories() {
      try {
        const catData = await apiClient.get("/categories");
        setCategories(catData);
      } catch (err) {
        console.error("Failed to load categories:", err);
      }
    }
    loadCategories();
  }, []);
  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const params = {};
        if (searchCat) params.category = searchCat;
        if (searchQuery) params.search = searchQuery;
        if (sort === "low") {
          params.sort = "price";
          params.order = "asc";
        } else if (sort === "high") {
          params.sort = "price";
          params.order = "desc";
        }
        const data = await apiClient.get("/products", { params });
        setProducts(data.products);
      } catch (err) {
        console.error("Failed to load products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [searchCat, searchQuery, sort]);
  const handleCategorySelect = (slug) => {
    navigate({
      search: (prev) => ({
        ...prev,
        category: slug || void 0,
      }),
    });
  };
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="bg-accent/40 rounded-2xl px-6 py-8 mb-8">
        <h1 className="text-3xl font-bold">Shop</h1>
        <p className="text-sm text-muted-foreground mt-1">
          <Link to="/" className="hover:text-primary transition">
            Home
          </Link>{" "}
          › Shop
          {searchCat && ` › ${categories.find((c) => c.slug === searchCat)?.name || searchCat}`}
          {searchQuery && ` › Search: "${searchQuery}"`}
        </p>
      </div>
      <div className="grid lg:grid-cols-[240px_1fr] gap-8">
        <aside className="space-y-6">
          <div>
            <h3 className="font-semibold mb-3">Categories</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <button
                  onClick={() => handleCategorySelect(null)}
                  className={`hover:text-primary cursor-pointer text-left ${!searchCat ? "text-primary font-semibold" : "text-muted-foreground"}`}
                >
                  All Products
                </button>
              </li>
              {categories.map((c) => (
                <li key={c.slug}>
                  <button
                    onClick={() => handleCategorySelect(c.slug)}
                    className={`hover:text-primary cursor-pointer text-left ${searchCat === c.slug ? "text-primary font-semibold" : "text-muted-foreground"}`}
                  >
                    {c.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
        <div>
          <div className="flex justify-between items-center mb-6">
            <p className="text-sm text-muted-foreground">
              {loading ? "Loading results..." : `Showing ${products.length} results`}
            </p>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border rounded-full px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-primary/20 bg-background"
            >
              <option value="default">Default sorting</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 border rounded-2xl bg-card">
              <p className="text-muted-foreground font-medium">
                No products found matching your search filters.
              </p>
              <button
                onClick={() => navigate({ search: {} })}
                className="mt-4 bg-primary text-primary-foreground text-xs font-semibold px-5 py-2.5 rounded-full hover:opacity-95"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-5 animate-in fade-in duration-200">
              {products.map((p) => (
                <ProductCard
                  key={p._id || p.id}
                  product={{ ...p, id: p.slug, image: p.images?.[0] }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
export { Route };
