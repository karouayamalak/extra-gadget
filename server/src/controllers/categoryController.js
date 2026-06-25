import Category from "../models/Category.js";
import Product from "../models/Product.js";

const getCategories = async (_req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    res.json(categories);
  } catch (error) {
    console.error("getCategories error:", error);
    res.status(500).json({ message: "Failed to fetch categories" });
  }
};

const getCategoryBySlug = async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug }).lean();
    if (!category) {
      res.status(404).json({ message: "Category not found" });
      return;
    }
    res.json(category);
  } catch (error) {
    console.error("getCategoryBySlug error:", error);
    res.status(500).json({ message: "Failed to fetch category" });
  }
};

const createCategory = async (req, res) => {
  try {
    const { name, description, icon, image } = req.body;
    if (!name || !name.trim()) {
      res.status(400).json({ message: "Category name is required" });
      return;
    }
    const slug = name
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");
    const existing = await Category.findOne({ $or: [{ name: name.trim() }, { slug }] });
    if (existing) {
      res.status(409).json({ message: "A category with this name already exists" });
      return;
    }
    const category = await Category.create({
      name: name.trim(),
      slug,
      description: description?.trim() || "",
      icon: icon?.trim() || "📦",
      image: image?.trim() || "https://images.unsplash.com/photo-1518770660439-4636190af475?w=400",
    });
    res.status(201).json(category);
  } catch (error) {
    console.error("createCategory error:", error);
    res.status(500).json({ message: "Failed to create category" });
  }
};

const updateCategory = async (req, res) => {
  try {
    const { name, description, icon, image } = req.body;
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ message: "Category not found" });
      return;
    }
    if (name && name.trim() !== category.name) {
      const slug = name
        .trim()
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
      const existing = await Category.findOne({
        $or: [{ name: name.trim() }, { slug }],
        _id: { $ne: category._id },
      });
      if (existing) {
        res.status(409).json({ message: "A category with this name already exists" });
        return;
      }
      category.name = name.trim();
      category.slug = slug;
    }
    if (description !== undefined) category.description = description.trim();
    if (icon !== undefined) category.icon = icon.trim();
    if (image !== undefined) category.image = image.trim();
    const updated = await category.save();
    res.json(updated);
  } catch (error) {
    console.error("updateCategory error:", error);
    res.status(500).json({ message: "Failed to update category" });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      res.status(404).json({ message: "Category not found" });
      return;
    }
    // Check if any products are using this category
    const productCount = await Product.countDocuments({ category: category._id });
    if (productCount > 0) {
      res.status(400).json({
        message: `Cannot delete: ${productCount} product(s) are still assigned to this category. Please reassign or delete those products first.`,
      });
      return;
    }
    await Category.findByIdAndDelete(req.params.id);
    res.json({ message: "Category deleted successfully" });
  } catch (error) {
    console.error("deleteCategory error:", error);
    res.status(500).json({ message: "Failed to delete category" });
  }
};

export { getCategories, getCategoryBySlug, createCategory, updateCategory, deleteCategory };
