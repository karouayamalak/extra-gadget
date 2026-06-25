import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";
import { Plus, Pencil, Trash2, X, Loader2, Save, Tag } from "lucide-react";
import * as LucideIcons from "lucide-react";

const Route = createFileRoute("/admin/categories")({
  component: AdminCategories,
});

const ICONS = [
  { label: "Box", value: "Package" },
  { label: "Phone", value: "Smartphone" },
  { label: "Laptop", value: "Laptop" },
  { label: "Headphones", value: "Headphones" },
  { label: "Gamepad", value: "Gamepad" },
  { label: "Monitor", value: "Monitor" },
  { label: "Keyboard", value: "Keyboard" },
  { label: "Mouse", value: "Mouse" },
  { label: "Camera", value: "Camera" },
  { label: "TV", value: "Tv" },
  { label: "Watch", value: "Watch" },
  { label: "Plug", value: "Plug" },
  { label: "Battery", value: "Battery" },
  { label: "Shield", value: "Shield" },
  { label: "Music", value: "Music" },
];

function renderCategoryIcon(iconName, className = "w-6 h-6") {
  const emojiMap = {
    "📦": "Package",
    "📱": "Smartphone",
    "💻": "Laptop",
    "🎧": "Headphones",
    "🎮": "Gamepad",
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

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [icon, setIcon] = useState("Package");
  const [image, setImage] = useState("");

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get("/categories");
      setCategories(data);
    } catch (err) {
      console.error("Failed to fetch categories:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const openAdd = () => {
    setEditingCat(null);
    setName("");
    setDescription("");
    setIcon("Package");
    setImage("https://images.unsplash.com/photo-1518770660439-4636190af475?w=400");
    setFormError("");
    setModalOpen(true);
  };

  const openEdit = (cat) => {
    setEditingCat(cat);
    setName(cat.name);
    setDescription(cat.description || "");
    setIcon(cat.icon || "Package");
    setImage(cat.image || "");
    setFormError("");
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!name.trim()) {
      setFormError("Category name is required.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        description: description.trim(),
        icon,
        image: image.trim(),
      };
      if (editingCat) {
        await apiClient.put(`/categories/${editingCat._id}`, payload);
      } else {
        await apiClient.post("/categories", payload);
      }
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      setFormError(err.message || "Failed to save category.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat) => {
    if (!confirm(`Delete category "${cat.name}"? Products must be reassigned first.`)) return;
    setDeleting(cat._id);
    try {
      await apiClient.delete(`/categories/${cat._id}`);
      fetchCategories();
    } catch (err) {
      alert(err.message || "Failed to delete category.");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-wrap justify-between items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-navy">Manage Categories</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Create, edit, or delete product categories for the storefront.
          </p>
        </div>
        <button
          onClick={openAdd}
          className="bg-primary hover:bg-primary/95 text-primary-foreground text-sm font-semibold rounded-full px-5 py-3 flex items-center gap-2 cursor-pointer transition shadow-md shadow-primary/10"
        >
          <Plus className="w-4 h-4" /> Add Category
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white border rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition group"
            >
              <div className="relative h-36 bg-slate-100 overflow-hidden">
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400 bg-slate-50">
                    {renderCategoryIcon(cat.icon, "w-12 h-12 stroke-[1.5]")}
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-navy/30 to-transparent" />
                <span className="absolute top-3 left-3 bg-white/95 backdrop-blur shadow-sm p-1.5 rounded-xl border flex items-center justify-center text-primary">
                  {renderCategoryIcon(cat.icon, "w-4 h-4")}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-bold text-navy text-base truncate">{cat.name}</h3>
                {cat.description && (
                  <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                    {cat.description}
                  </p>
                )}
                <p className="text-[11px] text-slate-400 mt-1 font-mono">/{cat.slug}</p>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => openEdit(cat)}
                    className="flex-1 py-2 border rounded-xl text-xs font-semibold hover:bg-slate-50 text-slate-600 hover:text-primary transition cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Pencil className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(cat)}
                    disabled={deleting === cat._id}
                    className="flex-1 py-2 border rounded-xl text-xs font-semibold hover:bg-rose-50 text-slate-600 hover:text-rose-600 transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-60"
                  >
                    {deleting === cat._id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="w-3.5 h-3.5" />
                    )}
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
          {categories.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground font-medium">
              No categories yet. Click "Add Category" to create the first one.
            </div>
          )}
        </div>
      )}

      {}
      {modalOpen && (
        <div className="fixed inset-0 bg-navy/40 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] overflow-y-auto border shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10">
              <h3 className="text-lg font-bold text-navy flex items-center gap-2">
                <Tag className="w-5 h-5 text-primary" />
                {editingCat ? "Edit Category" : "Add New Category"}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1.5 border rounded-full hover:bg-slate-100 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-6 space-y-5">
              {formError && (
                <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm px-4 py-3 rounded-xl">
                  {formError}
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  placeholder="e.g. Smartphones, Laptops..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  placeholder="Short description of this category..."
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-2">
                  Category Icon
                </label>
                <div className="grid grid-cols-5 gap-2 max-h-48 overflow-y-auto p-1 border rounded-2xl bg-slate-50/50">
                  {ICONS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setIcon(item.value)}
                      className={`py-2 px-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition cursor-pointer ${
                        icon === item.value
                          ? "border-primary bg-primary/10 text-primary font-bold animate-in zoom-in-95 duration-150"
                          : "border-border hover:border-primary/50 bg-white text-slate-500 hover:text-slate-700"
                      }`}
                    >
                      {renderCategoryIcon(item.value, "w-5 h-5")}
                      <span className="text-[10px] truncate max-w-full font-medium">
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-muted-foreground uppercase block mb-1">
                  Cover Image URL
                </label>
                {image && (
                  <img
                    src={image}
                    alt="preview"
                    className="w-full h-28 object-cover rounded-xl mb-2 border bg-slate-100"
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                )}
                <input
                  type="url"
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  className="w-full px-4 py-2.5 bg-muted/40 border border-border rounded-xl text-sm outline-none focus:border-primary transition"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="border-t pt-5 flex justify-end gap-3">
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
                    <Save className="w-4 h-4" />
                  )}
                  {editingCat ? "Save Changes" : "Create Category"}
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
