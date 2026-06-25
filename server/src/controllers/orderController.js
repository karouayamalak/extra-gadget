import Order from "../models/Order.js";
import Product from "../models/Product.js";

const createOrder = async (req, res) => {
  try {
    const { items, shippingAddress, paymentMethod, subtotal, shipping, tax, total } = req.body;
    if (!items || items.length === 0) {
      res.status(400).json({ message: "No order items provided" });
      return;
    }
    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.address) {
      res.status(400).json({ message: "Shipping address is incomplete" });
      return;
    }

    const processedItems = [];
    for (const item of items) {
      const product = await Product.findById(item.product);
      if (!product) {
        res.status(404).json({ message: `Product not found: ${item.name || item.product}` });
        return;
      }
      if (product.stock < item.quantity) {
        res.status(400).json({
          message: `Insufficient stock for product: ${product.name}. Available: ${product.stock}, Requested: ${item.quantity}`,
        });
        return;
      }
      // Decrement stock
      product.stock -= item.quantity;
      await product.save();

      processedItems.push({
        product: product._id,
        name: product.name,
        image: item.image || product.images?.[0] || "",
        price: item.price,
        quantity: item.quantity,
        costPrice: product.costPrice || 0,
      });
    }

    const order = await Order.create({
      user: req.user._id,
      items: processedItems,
      shippingAddress,
      paymentMethod: paymentMethod || "Credit Card",
      subtotal,
      shipping,
      tax,
      total,
      status: "pending",
    });
    res.status(201).json(order);
  } catch (error) {
    console.error("createOrder error:", error);
    res.status(500).json({ message: "Failed to create order" });
  }
};
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
    const isAdmin = req.user?.role === "admin";
    const safeOrders = isAdmin
      ? orders
      : orders.map((order) => {
          if (!order.items) return order;
          const safeItems = order.items.map(({ costPrice, ...item }) => item);
          return { ...order, items: safeItems };
        });
    res.json(safeOrders);
  } catch (error) {
    console.error("getMyOrders error:", error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).lean();
    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }
    const isAdmin = req.user?.role === "admin";
    if (String(order.user) !== req.user._id && !isAdmin) {
      res.status(403).json({ message: "Not authorized to view this order" });
      return;
    }
    if (!isAdmin && order.items) {
      order.items = order.items.map(({ costPrice, ...item }) => item);
    }
    res.json(order);
  } catch (error) {
    console.error("getOrderById error:", error);
    res.status(500).json({ message: "Failed to fetch order" });
  }
};
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();
    res.json(orders);
  } catch (error) {
    console.error("getAllOrders error:", error);
    res.status(500).json({ message: "Failed to fetch orders" });
  }
};
const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!status) {
      res.status(400).json({ message: "Status is required" });
      return;
    }
    const validStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
    if (!validStatuses.includes(status)) {
      res.status(400).json({ message: "Invalid order status" });
      return;
    }
    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404).json({ message: "Order not found" });
      return;
    }
    order.status = status;
    if (status === "delivered") {
      order.isDelivered = true;
      order.deliveredAt = /* @__PURE__ */ new Date();
    }
    if (status === "shipped" || status === "delivered") {
      order.isPaid = true;
      order.paidAt = order.paidAt || /* @__PURE__ */ new Date();
    }
    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    res.status(500).json({ message: "Failed to update order status" });
  }
};
export { createOrder, getAllOrders, getMyOrders, getOrderById, updateOrderStatus };
