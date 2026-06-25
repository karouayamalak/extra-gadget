import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-store";
import { apiClient } from "@/lib/api/client";
import { ShoppingBag, Calendar, Landmark, MapPin, Truck, Loader2 } from "lucide-react";
import { cn, formatPrice } from "@/lib/utils";
const Route = createFileRoute("/orders")({
  head: () => ({
    meta: [
      { title: "My Orders — Xtra Gadgets" },
      {
        name: "description",
        content: "Review your past order receipts and check shipping progress.",
      },
    ],
  }),
  component: Orders,
});
function Orders() {
  const { user, isInitialized } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    if (isInitialized && !user) {
      navigate({ to: "/login" });
      return;
    }
    async function fetchMyOrders() {
      if (!user) return;
      try {
        const data = await apiClient.get("/orders/mine");
        setOrders(data);
      } catch (err) {
        console.error("Failed to fetch user orders:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchMyOrders();
  }, [user, isInitialized, navigate]);
  if (loading || !isInitialized) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-32">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground">Loading order history...</p>
      </div>
    );
  }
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
        return "bg-muted text-muted-foreground";
    }
  };
  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="bg-accent/40 rounded-2xl px-6 py-8 mb-10">
        <h1 className="text-3xl font-bold">My Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">
          <Link to="/" className="hover:text-primary transition">
            Home
          </Link>{" "}
          › Orders
        </p>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-card border rounded-2xl">
          <ShoppingBag className="w-16 h-16 mx-auto text-muted-foreground/40" />
          <h3 className="text-lg font-bold text-navy mt-4">No orders placed yet</h3>
          <p className="text-muted-foreground text-sm mt-1">
            Explore our collection and get your first gadgets today.
          </p>
          <Link
            to="/shop"
            className="mt-6 inline-block bg-primary text-primary-foreground rounded-full px-6 py-3 text-sm font-semibold hover:opacity-95 shadow-md shadow-primary/10 transition"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div
              key={order._id}
              className="bg-card border rounded-3xl overflow-hidden hover:shadow-lg transition duration-200"
            >
              {}
              <div className="bg-muted/30 border-b px-6 py-4 flex flex-wrap justify-between items-center gap-4">
                <div className="flex items-center gap-5">
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                      Order ID
                    </p>
                    <p className="text-sm font-semibold text-navy font-mono">
                      #{order._id.substring(18)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                      Date Placed
                    </p>
                    <div className="flex items-center gap-1 text-sm text-foreground/80 font-medium mt-0.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(order.createdAt).toLocaleDateString(void 0, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </div>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                      Payment Method
                    </p>
                    <div className="flex items-center gap-1 text-sm text-foreground/80 font-medium mt-0.5">
                      <Landmark className="w-3.5 h-3.5" />
                      {order.paymentMethod || "Credit Card"}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "px-3 py-1 rounded-full text-xs font-semibold capitalize border",
                      getStatusClass(order.status),
                    )}
                  >
                    {order.status}
                  </span>
                  <div className="text-right">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">
                      Total Value
                    </p>
                    <p className="text-lg font-extrabold text-primary">
                      {formatPrice(order.total)}
                    </p>
                  </div>
                </div>
              </div>

              {}
              <div className="p-6 grid md:grid-cols-[1fr_300px] gap-8">
                {}
                <div className="space-y-4">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex gap-4 items-center">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-14 h-14 object-contain bg-muted/40 border rounded-xl p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-navy truncate">{item.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">Qty: {item.quantity}</p>
                      </div>
                      <p className="text-sm font-bold text-navy text-right">
                        {formatPrice(item.price)}
                      </p>
                    </div>
                  ))}
                </div>

                {}
                <div className="bg-muted/15 border rounded-2xl p-5 space-y-4 text-sm">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-navy">Delivery Address</p>
                      <p className="text-xs text-muted-foreground mt-1 font-medium">
                        {order.shippingAddress.fullName}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {order.shippingAddress.address}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {order.shippingAddress.city}{" "}
                        {order.shippingAddress.wilaya
                          ? `(Wilaya: ${order.shippingAddress.wilaya})`
                          : ""}
                      </p>
                      <p className="text-xs text-muted-foreground font-medium">
                        {order.shippingAddress.country}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 border-t pt-3.5">
                    <Truck className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <p className="font-bold text-navy">Fulfillment Status</p>
                      <p className="text-xs text-muted-foreground mt-1 capitalize font-medium">
                        Status: <strong className="text-foreground">{order.status}</strong>
                      </p>
                      {order.deliveredAt && (
                        <p className="text-[10px] text-primary font-semibold mt-1">
                          Delivered: {new Date(order.deliveredAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
export { Route };
