import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";
import {
  DollarSign,
  ShoppingCart,
  Users,
  Package,
  Loader2,
  ArrowUpRight,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { cn, formatPrice } from "@/lib/utils";
const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});
function AdminOverview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function fetchStats() {
      try {
        const data = await apiClient.get("/stats");
        setStats(data);
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);
  if (loading || !stats) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }
  const { metrics, recentOrders, monthlySales, categoryDistribution } = stats;
  const cardData = [
    {
      title: "Total Revenue",
      value: formatPrice(metrics.totalRevenue),
      icon: DollarSign,
      change: "+12.5% vs last month",
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      title: "Total Profit",
      value: formatPrice(metrics.totalProfit || 0),
      icon: TrendingUp,
      change: `Margin: ${
        metrics.totalRevenue
          ? Math.round(((metrics.totalProfit || 0) / metrics.totalRevenue) * 100)
          : 0
      }%`,
      color: "text-amber-600 bg-amber-50 border-amber-100",
    },
    {
      title: "Total Orders",
      value: metrics.totalOrders,
      icon: ShoppingCart,
      change: "+8.2% vs last month",
      color: "text-blue-600 bg-blue-50 border-blue-100",
    },
    {
      title: "Active Users",
      value: metrics.totalUsers,
      icon: Users,
      change: "+5.4% vs last month",
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
    },
    {
      title: "Total Products",
      value: metrics.totalProducts,
      icon: Package,
      change: "Catalog inventory count",
      color: "text-purple-600 bg-purple-50 border-purple-100",
    },
  ];
  const COLORS = ["#4f46e5", "#06b6d4", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];
  const getStatusClass = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-800 border-amber-200";
      case "processing":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "shipped":
        return "bg-indigo-100 text-indigo-800 border-indigo-200";
      case "delivered":
        return "bg-emerald-100 text-emerald-800 border-emerald-200";
      case "cancelled":
        return "bg-rose-100 text-rose-800 border-rose-200";
      default:
        return "bg-slate-100 text-slate-800 border-slate-200";
    }
  };
  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-bold text-navy">Dashboard Overview</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Real-time business summary and revenue projections.
        </p>
      </div>

      {}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {cardData.map((card, idx) => (
          <div
            key={idx}
            className="bg-white border rounded-3xl p-6 shadow-sm flex items-start gap-4"
          >
            <div
              className={cn(
                "w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border",
                card.color,
              )}
            >
              <card.icon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {card.title}
              </p>
              <p className="text-2xl font-extrabold text-navy mt-1">{card.value}</p>
              <p className="text-xs text-muted-foreground mt-1.5 font-medium">{card.change}</p>
            </div>
          </div>
        ))}
      </div>

      {}
      <div className="grid lg:grid-cols-3 gap-8">
        {}
        <div className="bg-white border rounded-3xl p-6 shadow-sm lg:col-span-2 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="font-bold text-navy text-base">Sales Revenue Trend</h3>
              <p className="text-xs text-muted-foreground mt-0.5">
                Monthly revenue comparison for the last 6 months.
              </p>
            </div>
            <div className="flex items-center gap-1 text-xs text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full font-semibold border border-emerald-100">
              <TrendingUp className="w-3.5 h-3.5" />
              Upward Growth
            </div>
          </div>
          <div className="h-80 w-full text-xs font-medium">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySales} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" stroke="#64748b" tickLine={false} axisLine={false} />
                <YAxis
                  stroke="#64748b"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${Number(v).toLocaleString("fr-DZ")} DA`}
                />
                <Tooltip
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      return (
                        <div className="bg-navy text-white p-3 rounded-xl shadow-xl border border-navy/20">
                          <p className="text-xs font-semibold">{payload[0].payload.name}</p>
                          <p className="text-sm font-extrabold mt-1 text-primary-foreground">
                            Revenue: {formatPrice(payload[0].value)}
                          </p>
                          <p className="text-[10px] text-white/70 mt-0.5">
                            Orders: {payload[0].payload.orders}
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="sales"
                  stroke="#4f46e5"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorSales)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {}
        <div className="bg-white border rounded-3xl p-6 shadow-sm flex flex-col justify-between">
          <div className="border-b pb-4">
            <h3 className="font-bold text-navy text-base">Category Catalog Share</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Product distribution per department.
            </p>
          </div>
          <div className="h-60 w-full flex items-center justify-center">
            {categoryDistribution.length === 0 ? (
              <p className="text-xs text-muted-foreground font-medium">No products registered.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-navy text-white px-3 py-2 rounded-xl shadow-lg text-xs font-semibold">
                            {payload[0].name}: {payload[0].value} products
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-medium border-t pt-4">
            {categoryDistribution.slice(0, 4).map((entry, index) => (
              <div key={entry.name} className="flex items-center gap-1.5 truncate">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: COLORS[index % COLORS.length] }}
                />
                <span className="truncate text-slate-600">{entry.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {}
      <div className="bg-white border rounded-3xl p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b pb-4">
          <div>
            <h3 className="font-bold text-navy text-base">Recent Sales Transactions</h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              List of the last 6 customer transactions completed.
            </p>
          </div>
          <Link
            to="/admin/orders"
            className="text-xs font-bold text-primary hover:text-primary/95 flex items-center gap-1 py-1 px-3 border rounded-full hover:bg-slate-50 transition"
          >
            Manage All Orders <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b text-xs uppercase tracking-wider text-muted-foreground font-bold">
                <th className="pb-3 pr-4 font-semibold">Order ID</th>
                <th className="pb-3 pr-4 font-semibold">Customer</th>
                <th className="pb-3 pr-4 font-semibold">Date</th>
                <th className="pb-3 pr-4 font-semibold text-right">Items</th>
                <th className="pb-3 pr-4 font-semibold text-right">Total</th>
                <th className="pb-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {recentOrders.map((order) => (
                <tr key={order._id} className="hover:bg-slate-50/50">
                  <td className="py-3.5 pr-4 font-mono font-semibold text-slate-700 text-xs">
                    #{order._id.substring(18)}
                  </td>
                  <td className="py-3.5 pr-4 font-medium">
                    <div>
                      <p className="text-navy">{order.user?.name || "Customer"}</p>
                      <p className="text-xs text-muted-foreground">
                        {order.user?.email || "guest@example.com"}
                      </p>
                    </div>
                  </td>
                  <td className="py-3.5 pr-4 text-slate-500 font-medium">
                    {new Date(order.createdAt).toLocaleDateString(void 0, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-semibold text-slate-600">
                    {order.items.reduce((acc, it) => acc + (it.quantity || 1), 0)}
                  </td>
                  <td className="py-3.5 pr-4 text-right font-bold text-navy">
                    {formatPrice(order.total)}
                  </td>
                  <td className="py-3.5 text-right">
                    <span
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border inline-block",
                        getStatusClass(order.status),
                      )}
                    >
                      {order.status}
                    </span>
                  </td>
                </tr>
              ))}
              {recentOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-muted-foreground font-medium">
                    No sales recorded.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export { Route };
