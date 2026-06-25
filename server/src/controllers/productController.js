import mongoose from "mongoose";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
const getProducts = async (req, res) => {
  try {
    const query = {};
    if (req.query.category) {
      const cat = await Category.findOne({ slug: req.query.category });
      if (cat) {
        query.category = cat._id;
      }
    }
    if (req.query.search) {
      query.$text = { $search: String(req.query.search) };
    }
    if (req.query.minPrice || req.query.maxPrice) {
      query.price = {};
      if (req.query.minPrice) query.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) query.price.$lte = Number(req.query.maxPrice);
    }
    if (req.query.featured === "true") {
      query.isFeatured = true;
    }
    if (req.query.onSale === "true") {
      query.isOnSale = true;
    }
    const sortField = String(req.query.sort || "createdAt");
    const sortOrder = req.query.order === "asc" ? 1 : -1;
    const sortObj = { [sortField]: sortOrder };
    const page = Math.max(1, parseInt(String(req.query.page || "1"), 10));
    const limit = Math.min(50, parseInt(String(req.query.limit || "12"), 10));
    const skip = (page - 1) * limit;
    const isAdmin = req.user?.role === "admin";
    const [products, total] = await Promise.all([
      Product.find(query)
        .populate("category", "name slug")
        .sort(sortObj)
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(query),
    ]);
    // Strip costPrice from public responses
    const safeProducts = isAdmin ? products : products.map(({ costPrice, ...p }) => p);
    res.json({
      products: safeProducts,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("getProducts error:", error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
};
const getProductBySlug = async (req, res) => {
  try {
    const isAdmin = req.user?.role === "admin";
    const product = await Product.findOne({ slug: req.params.slug })
      .populate("category", "name slug _id")
      .lean();
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    // Strip costPrice from public responses
    if (!isAdmin) {
      const { costPrice, ...safeProduct } = product;
      res.json(safeProduct);
      return;
    }
    res.json(product);
  } catch (error) {
    console.error("getProductBySlug error:", error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
};
const getProductById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      res.status(400).json({ message: "Invalid product ID format" });
      return;
    }
    const isAdmin = req.user?.role === "admin";
    const product = await Product.findById(req.params.id).populate("category", "name slug").lean();
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    // Strip costPrice from public responses
    if (!isAdmin) {
      const { costPrice, ...safeProduct } = product;
      res.json(safeProduct);
      return;
    }
    res.json(product);
  } catch (error) {
    console.error("getProductById error:", error);
    res.status(500).json({ message: "Failed to fetch product" });
  }
};
const updateCategoryProductCount = async (categoryId) => {
  if (!categoryId) return;
  try {
    const count = await Product.countDocuments({ category: categoryId });
    await Category.findByIdAndUpdate(categoryId, { productCount: count });
  } catch (error) {
    console.error("updateCategoryProductCount error:", error);
  }
};
const slugify = (text) => {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "")
    .replace(/--+/g, "-");
};
const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      originalPrice,
      fidelPrice,
      costPrice,
      images,
      category,
      brand,
      stock,
      sku,
      specs,
      tags,
      isFeatured,
      isOnSale,
      discount,
    } = req.body;
    if (!name || !description || !price || !category || !brand) {
      res
        .status(400)
        .json({ message: "Please provide name, description, price, category, and brand" });
      return;
    }
    let slug = slugify(name);
    const slugExists = await Product.findOne({ slug });
    if (slugExists) {
      slug = `${slug}-${Math.random().toString(36).substring(2, 7)}`;
    }
    const product = await Product.create({
      name,
      slug,
      description,
      price,
      originalPrice,
      fidelPrice,
      costPrice,
      images: images || [],
      category,
      brand,
      stock: stock || 0,
      sku: sku || `SKU-${Date.now()}-${Math.floor(Math.random() * 1e3)}`,
      specs: specs || [],
      tags: tags || [],
      isFeatured: !!isFeatured,
      isOnSale: !!isOnSale,
      discount,
    });
    await updateCategoryProductCount(category);
    res.status(201).json(product);
  } catch (error) {
    console.error("createProduct error:", error);
    res.status(500).json({ message: "Failed to create product" });
  }
};
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid product ID format" });
      return;
    }
    const product = await Product.findById(id);
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    const originalCategory = product.category;
    const fieldsToUpdate = [
      "name",
      "description",
      "price",
      "originalPrice",
      "fidelPrice",
      "costPrice",
      "images",
      "category",
      "brand",
      "stock",
      "sku",
      "specs",
      "tags",
      "isFeatured",
      "isOnSale",
      "discount",
    ];
    fieldsToUpdate.forEach((field) => {
      if (req.body[field] !== void 0) {
        product[field] = req.body[field];
      }
    });
    if (req.body.name) {
      product.slug = slugify(req.body.name);
    }
    const updatedProduct = await product.save();
    if (req.body.category && String(originalCategory) !== String(req.body.category)) {
      await updateCategoryProductCount(originalCategory);
      await updateCategoryProductCount(req.body.category);
    } else {
      await updateCategoryProductCount(originalCategory);
    }
    res.json(updatedProduct);
  } catch (error) {
    console.error("updateProduct error:", error);
    res.status(500).json({ message: "Failed to update product" });
  }
};
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({ message: "Invalid product ID format" });
      return;
    }
    const product = await Product.findById(id);
    if (!product) {
      res.status(404).json({ message: "Product not found" });
      return;
    }
    const categoryId = product.category;
    await Product.findByIdAndDelete(id);
    await updateCategoryProductCount(categoryId);
    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("deleteProduct error:", error);
    res.status(500).json({ message: "Failed to delete product" });
  }
};
export {
  createProduct,
  deleteProduct,
  getProductById,
  getProductBySlug,
  getProducts,
  updateProduct,
};
