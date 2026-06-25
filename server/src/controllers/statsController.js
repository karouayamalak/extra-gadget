import Order from "../models/Order.js";
import User from "../models/User.js";
import Product from "../models/Product.js";
import Category from "../models/Category.js";
const getDashboardStats = async (req, res) => {
  try {
    const [totalOrders, totalUsers, totalProducts] = await Promise.all([
      Order.countDocuments({}),
      User.countDocuments({ role: "user" }),
      Product.countDocuments({}),
    ]);
    const ordersForRevenue = await Order.find({ status: { $ne: "cancelled" } })
      .select("total items")
      .lean();
    const totalRevenue = ordersForRevenue.reduce((acc, order) => acc + (order.total || 0), 0);

    // Fallback product cost map for orders created before costPrice was added to Order schema
    const allProducts = await Product.find({}).select("costPrice").lean();
    const productCostMap = {};
    allProducts.forEach((p) => {
      productCostMap[String(p._id)] = p.costPrice || 0;
    });

    let totalProfit = 0;
    for (const order of ordersForRevenue) {
      if (order.items) {
        for (const item of order.items) {
          const itemCost =
            item.costPrice !== undefined
              ? item.costPrice
              : productCostMap[String(item.product)] || 0;
          totalProfit += (item.price - itemCost) * (item.quantity || 1);
        }
      }
    }

    const recentOrders = await Order.find({})
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(6)
      .lean();
    const sixMonthsAgo = /* @__PURE__ */ new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    sixMonthsAgo.setDate(1);
    sixMonthsAgo.setHours(0, 0, 0, 0);
    const monthlyAggregate = await Order.aggregate([
      {
        $match: {
          createdAt: { $gte: sixMonthsAgo },
          status: { $ne: "cancelled" },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          sales: { $sum: "$total" },
          count: { $sum: 1 },
        },
      },
      {
        $sort: { "_id.year": 1, "_id.month": 1 },
      },
    ]);
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];
    const monthlySales = monthlyAggregate.map((item) => {
      const monthIndex = item._id.month - 1;
      return {
        name: `${months[monthIndex]} ${item._id.year}`,
        sales: Math.round(item.sales),
        orders: item.count,
      };
    });
    if (monthlySales.length === 0) {
      const currentMonth = /* @__PURE__ */ new Date().getMonth();
      for (let i = 5; i >= 0; i--) {
        const d = /* @__PURE__ */ new Date();
        d.setMonth(currentMonth - i);
        monthlySales.push({
          name: `${months[d.getMonth()]} ${d.getFullYear()}`,
          sales: 0,
          orders: 0,
        });
      }
    }
    const categories = await Category.find({}).lean();
    const categoryDistribution = await Promise.all(
      categories.map(async (cat) => {
        const count = await Product.countDocuments({ category: cat._id });
        return {
          name: cat.name,
          value: count,
        };
      }),
    );
    res.json({
      metrics: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalProfit: Math.round(totalProfit * 100) / 100,
        totalOrders,
        totalUsers,
        totalProducts,
      },
      recentOrders,
      monthlySales,
      categoryDistribution: categoryDistribution.filter((c) => c.value > 0),
    });
  } catch (error) {
    console.error("getDashboardStats error:", error);
    res.status(500).json({ message: "Failed to fetch dashboard stats" });
  }
};
export { getDashboardStats };
