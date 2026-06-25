import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";
import { formatPrice } from "@/lib/utils";
import { Plus, Pencil, Trash2, X, Loader2, Save, FileEdit, Crown, DollarSign } from "lucide-react";
const Route = createFileRoute("/admin/products")({
  component: AdminProducts,
});
function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [name, setName] = useState("");
  const [brand, setBrand] = useState("");
  const [price, setPrice] = useState("");
  const [originalPrice, setOriginalPrice] = useState("");
  const [fidelPrice, setFidelPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [stock, setStock] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadLoading, setUploadLoading] = useState(false);
  const [specs, setSpecs] = useState([]);
  const [tags, setTags] = useState("");
  const [specKey, setSpecKey] = useState("");
  const [specVal, setSpecVal] = useState("");
  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const [prodData, catData] = await Promise.all([
        apiClient.get("/products?limit=50"),
        apiClient.get("/categories"),
      ]);
      setProducts(prodData.products);
      setCategories(catData);
    } catch (err) {
      console.error("Failed to fetch admin catalog data:", err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchCatalog();
  }, []);
  const openAddModal = () => {
    setEditingProduct(null);
    setName("");
    setBrand("");
    setPrice("");
    setOriginalPrice("");
    setFidelPrice("");
    setCostPrice("");
    setStock("");
    setCategory(categories[0]?._id || "");
    setDescription("");
    setImageUrl("");
    setSpecs([]);
    setTags("");
    setFormError("");
    setModalOpen(true);
  };
  const openEditModal = (p) => {
    setEditingProduct(p);
    setName(p.name || "");
    setBrand(p.brand || "");
    setPrice(String(p.price || ""));
    setOriginalPrice(String(p.originalPrice || ""));
    setFidelPrice(String(p.fidelPrice || ""));
    setCostPrice(String(p.costPrice || ""));
    setStock(String(p.stock || ""));
    setCategory(typeof p.category === "object" ? p.category._id : p.category);
    setDescription(p.description || "");
    setImageUrl(p.images?.[0] || "");
    setSpecs(p.specs || []);
    setTags(p.tags?.join(", ") || "");
    setFormError("");
    setModalOpen(true);
  };
  const handleAddSpec = () => {
    if (!specKey || !specVal) return;
    setSpecs([...specs, { key: specKey, value: specVal }]);
    setSpecKey("");
    setSpecVal("");
  };
  const handleRemoveSpec = (idx) => {
    setSpecs(specs.filter((_, i) => i !== idx));
  };
  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!name || !description || !price || !category || !brand || !stock) {
      setFormError("Please fill out all required fields.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name,
        brand,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : void 0,
        fidelPrice: fidelPrice ? Number(fidelPrice) : void 0,
        costPrice: costPrice ? Number(costPrice) : void 0,
        stock: Number(stock),
        category,
        description,
        images: imageUrl ? [imageUrl] : [],
        specs,
        tags: tags ? tags.split(",").map((t) => t.trim()) : [],
        isOnSale: originalPrice ? Number(originalPrice) > Number(price) : false,
      };
      if (editingProduct) {
        await apiClient.put(`/products/${editingProduct._id}`, payload);
      } else {
        await apiClient.post("/products", payload);
      }
      setModalOpen(false);
      fetchCatalog();
    } catch (err) {
      setFormError(err.message || "Failed to save product.");
    } finally {
      setSaving(false);
    }
  };
  const handleDeleteProduct = async (id) => {
    if (!confirm("Are you sure you want to delete this product? This action cannot be undone."))
      return;
    try {
      await apiClient.delete(`/products/${id}`);
      fetchCatalog();
    } catch (err) {
      alert(err.message || "Failed to delete product.");
    }
  };
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Manage Products</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Add, edit, or delete items from the storefront inventory catalog.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-full px-5 py-3 flex items-center gap-2 cursor-pointer transition shadow-md shadow-primary/10"
        >
          <Plus className="w-4 h-4" /> Add New Product
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="bg-white border rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground font-bold bg-slate-50/50">
                  <th className="p-4">Image</th>
                  <th className="p-4">Product details</th>
                  <th className="p-4">Category</th>
                  <th className="p-4 text-right">Price</th>
                  <th className="p-4 text-right">Cost & Profit</th>
                  <th className="p-4 text-right">Stock</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {products.map((p) => {
                  const catName = typeof p.category === "object" ? p.category.name : p.category;
                  return (
                    <tr key={p._id} className="hover:bg-slate-50/50">
                      <td className="p-4">
                        <img
                          src={
                            p.images?.[0] ||
                            "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=100"
                          }
                          alt={p.name}
                          className="w-12 h-12 object-contain rounded-lg border bg-muted/30 p-1"
                        />
                      </td>
                      <td className="p-4">
                        <div className="max-w-xs truncate">
                          <p className="font-bold text-navy truncate">{p.name}</p>
                          <p className="text-xs text-muted-foreground mt-0.5 truncate">
                            {p.brand} · SKU: {p.sku || "N/A"}
                          </p>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="bg-slate-100 text-slate-700 font-semibold px-2.5 py-1 rounded-md text-xs border">
                          {catName}
                        </span>
                      </td>
                      <td className="p-4 text-right font-extrabold text-navy">
                        {formatPrice(p.price)}
                        {p.originalPrice && (
                          <span className="text-[10px] text-muted-foreground line-through block font-medium">
                            {formatPrice(p.originalPrice)}
                          </span>
                        )}
                        {p.fidelPrice && (
                          <span className="text-[10px] text-amber-600 flex items-center justify-end gap-1 font-semibold">
                            <Crown className="w-2.5 h-2.5 text-amber-500" />{" "}
                            {formatPrice(p.fidelPrice)} (VIP)
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {p.costPrice ? (
                          <div className="text-xs space-y-0.5 inline-block text-left">
                            <div className="text-slate-500 font-medium">
                              Cost: {formatPrice(p.costPrice)}
                            </div>
                            <div className="font-semibold text-emerald-600">
                              Profit: {formatPrice(p.price - p.costPrice)}
                            </div>
                            <div className="text-[10px] font-bold text-emerald-600">
                              ({Math.round(((p.price - p.costPrice) / p.price) * 100)}% margin)
                            </div>
                            {p.fidelPrice && (
                              <div className="text-[10px] font-medium text-amber-600 border-t pt-0.5 mt-0.5 border-dashed">
                                VIP Profit: {formatPrice(p.fidelPrice - p.costPrice)} (
                                {Math.round(((p.fidelPrice - p.costPrice) / p.fidelPrice) * 100)}%)
                              </div>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground italic">No cost set</span>
                        )}
                      </td>
                      <td className="p-4 text-right font-semibold text-slate-700">
                        {p.stock} units
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => openEditModal(p)}
                            className="p-2 border rounded-xl hover:bg-slate-100 text-slate-600 hover:text-primary transition cursor-pointer"
                            title="Edit Product"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p._id)}
                            className="p-2 border rounded-xl hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition cursor-pointer"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {products.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-20 text-muted-foreground font-medium bg-card"
                    >
                      No products registered. Get started by clicking "Add New Product".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {}
      {modalOpen && (
        <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-y-auto border shadow-2xl animate-in zoom-in-95 duration-200">
            {}
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-lg font-bold text-navy flex items-center gap-2">
                <FileEdit className="w-5 h-5 text-primary" />
                {editingProduct ? "Edit Product Details" : "Register New Product"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 border rounded-full hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {}
            <form onSubmit={handleSaveProduct} className="p-6 space-y-5">
              {formError && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm px-4 py-3 rounded-xl">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="e.g. ProPhone X15 Ultra"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="e.g. Apple, Samsung, Sony"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  >
                    {categories.map((cat) => (
                      <option key={cat._id} value={cat._id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Selling Price (DA) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="e.g. 150000"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Original Price (DA) (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="e.g. 180000"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1 flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-amber-500" /> Fidèle Price (DA) (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={fidelPrice}
                    onChange={(e) => setFidelPrice(e.target.value)}
                    className="w-full px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-xl text-sm outline-none focus:border-amber-400 transition"
                    placeholder="Special price for VIP clients"
                  />
                  <p className="text-[10px] text-amber-600 mt-1 font-medium">
                    Loyal (Fidèle) customers will pay this price instead.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1 flex items-center gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-500" /> Original Cost / Purchase
                    Cost (DA) (Optional)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={costPrice}
                    onChange={(e) => setCostPrice(e.target.value)}
                    className="w-full px-4 py-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-sm outline-none focus:border-emerald-400 transition"
                    placeholder="Purchase price from supplier"
                  />
                  <p className="text-[10px] text-emerald-600 mt-1 font-medium">
                    Only visible to owner. Used to track profit margins.
                  </p>
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Stock Count *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="e.g. 50"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Tags (Comma Separated)
                  </label>
                  <input
                    type="text"
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="e.g. 5G, flagship, camera"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Product Image *
                  </label>
                  <div className="flex items-center gap-4">
                    {imageUrl && (
                      <img
                        src={imageUrl}
                        alt="Preview"
                        className="w-16 h-16 object-contain rounded-xl border bg-muted/30 p-1 shrink-0"
                      />
                    )}
                    <div className="flex-1">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files[0];
                          if (!file) return;
                          setUploadLoading(true);
                          setFormError("");
                          try {
                            const formData = new FormData();
                            formData.append("image", file);
                            const res = await apiClient("/upload", {
                              method: "POST",
                              body: formData,
                            });
                            setImageUrl(res.url);
                          } catch (err) {
                            setFormError("Failed to upload image: " + err.message);
                          } finally {
                            setUploadLoading(false);
                          }
                        }}
                        className="w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer"
                      />
                      {uploadLoading && (
                        <p className="text-xs text-primary flex items-center gap-1.5 mt-1.5">
                          <Loader2 className="w-3 h-3 animate-spin" /> Uploading image...
                        </p>
                      )}
                      <p className="text-[10px] text-muted-foreground mt-1">
                        Choose an image from your computer to upload directly to the server.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                    Description *
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                    placeholder="Write detailed descriptive text..."
                  />
                </div>
              </div>

              {}
              <div className="border-t pt-4 space-y-3">
                <h4 className="text-xs font-bold text-navy uppercase tracking-wider">
                  Product Specifications
                </h4>
                <div className="grid grid-cols-[1fr_1fr_auto] gap-2 items-center">
                  <input
                    type="text"
                    value={specKey}
                    onChange={(e) => setSpecKey(e.target.value)}
                    className="px-3 py-2 bg-muted/30 border border-border rounded-lg text-xs outline-none"
                    placeholder="Key (e.g. RAM)"
                  />
                  <input
                    type="text"
                    value={specVal}
                    onChange={(e) => setSpecVal(e.target.value)}
                    className="px-3 py-2 bg-muted/30 border border-border rounded-lg text-xs outline-none"
                    placeholder="Value (e.g. 16GB)"
                  />
                  <button
                    type="button"
                    onClick={handleAddSpec}
                    className="bg-navy text-white text-xs font-bold py-2 px-4 rounded-lg cursor-pointer hover:opacity-90"
                  >
                    Add
                  </button>
                </div>

                {specs.length > 0 && (
                  <div className="border rounded-2xl overflow-hidden max-w-md bg-slate-50/50">
                    {specs.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex justify-between items-center border-b px-4 py-2 text-xs"
                      >
                        <span className="font-semibold text-navy">{item.key}:</span>
                        <div className="flex items-center gap-3">
                          <span className="text-slate-600">{item.value}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSpec(idx)}
                            className="text-destructive hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {}
              <div className="border-t pt-5 flex justify-end gap-3 bg-white">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-5 py-3 border rounded-full text-sm font-semibold hover:bg-slate-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-bold rounded-full px-6 py-3 flex items-center gap-2 cursor-pointer transition shadow-md shadow-primary/20"
                >
                  {saving ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Save className="w-4 h-4" /> Save Product
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
export { Route };
