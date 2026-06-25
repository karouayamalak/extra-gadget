import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, Fragment } from "react";
import { apiClient } from "@/lib/api/client";
import { ChevronDown, ChevronUp, MapPin, Loader2, ListOrdered } from "lucide-react";
import { cn } from "@/lib/utils";
const Route = createFileRoute("/admin/orders")({
  component: AdminOrders,
});
function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [updatingId, setUpdatingId] = useState(null);
  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get("/orders");
      setOrders(data);
    } catch (err) {
      console.error("Failed to load admin orders list:", err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchOrders();
  }, []);
  const handleStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await apiClient.put(`/orders/${id}/status`, { status: newStatus });
      fetchOrders();
    } catch (err) {
      alert(err.message || "Failed to update order status.");
    } finally {
      setUpdatingId(null);
    }
  };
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
  const toggleExpand = (id) => {
    if (expandedOrderId === id) {
      setExpandedOrderId(null);
    } else {
      setExpandedOrderId(id);
    }
  };
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-bold text-navy">Manage Orders</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Track customer orders, check shipment logs, and fulfill transactions.
        </p>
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
                  <th className="p-4">ID</th>
                  <th className="p-4">Customer Details</th>
                  <th className="p-4">Date Placed</th>
                  <th className="p-4 text-right">Items Count</th>
                  <th className="p-4 text-right">Total Amount</th>
                  <th className="p-4 text-center">Fulfillment Status</th>
                  <th className="p-4 text-center">Fulfill Status</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {orders.map((order) => {
                  const isExpanded = expandedOrderId === order._id;
                  const totalItems = order.items.reduce((acc, it) => acc + (it.quantity || 1), 0);
                  return (
                    <Fragment key={order._id}>
                      {}
                      <tr
                        className={cn(
                          "hover:bg-slate-50/40 transition cursor-pointer",
                          isExpanded && "bg-slate-50/50",
                        )}
                      >
                        <td
                          className="p-4 font-mono text-xs font-semibold text-slate-700"
                          onClick={() => toggleExpand(order._id)}
                        >
                          <div className="flex items-center gap-1">
                            {isExpanded ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                            #{order._id.substring(18)}
                          </div>
                        </td>
                        <td className="p-4" onClick={() => toggleExpand(order._id)}>
                          <div>
                            <p className="font-bold text-navy">{order.user?.name || "Customer"}</p>
                            <p className="text-xs text-muted-foreground">
                              {order.user?.email || "guest@example.com"}
                            </p>
                          </div>
                        </td>
                        <td
                          className="p-4 text-slate-500 font-medium"
                          onClick={() => toggleExpand(order._id)}
                        >
                          {new Date(order.createdAt).toLocaleDateString(void 0, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td
                          className="p-4 text-right font-bold text-slate-600"
                          onClick={() => toggleExpand(order._id)}
                        >
                          {totalItems}
                        </td>
                        <td
                          className="p-4 text-right font-extrabold text-primary"
                          onClick={() => toggleExpand(order._id)}
                        >
                          ${order.total.toFixed(2)}
                        </td>
                        <td className="p-4 text-center" onClick={() => toggleExpand(order._id)}>
                          <span
                            className={cn(
                              "px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize border inline-block",
                              getStatusClass(order.status),
                            )}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          {updatingId === order._id ? (
                            <Loader2 className="w-4 h-4 animate-spin mx-auto text-primary" />
                          ) : (
                            <select
                              value={order.status}
                              onChange={(e) => handleStatusChange(order._id, e.target.value)}
                              className="border rounded-lg px-2.5 py-1.5 text-xs outline-none focus:ring-2 focus:ring-primary/20 bg-background font-medium"
                            >
                              <option value="pending">Pending</option>
                              <option value="processing">Processing</option>
                              <option value="shipped">Shipped</option>
                              <option value="delivered">Delivered</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          )}
                        </td>
                      </tr>

                      {}
                      {isExpanded && (
                        <tr className="bg-slate-50/30">
                          <td colSpan={7} className="p-6 border-b">
                            <div className="grid md:grid-cols-[1fr_320px] gap-8 animate-in slide-in-from-top-1 duration-150 text-slate-700">
                              {}
                              <div className="space-y-4">
                                <h4 className="text-xs font-bold text-navy uppercase tracking-wider flex items-center gap-1.5 border-b pb-2">
                                  <ListOrdered className="w-4 h-4 text-primary" /> Ordered Products
                                  Snapshot
                                </h4>
                                <div className="space-y-3">
                                  {order.items.map((item, idx) => (
                                    <div
                                      key={idx}
                                      className="flex items-center gap-4 justify-between bg-white border p-3 rounded-2xl"
                                    >
                                      <div className="flex items-center gap-3">
                                        <img
                                          src={item.image}
                                          alt={item.name}
                                          className="w-10 h-10 object-contain bg-slate-50 rounded-lg p-1"
                                        />
                                        <div>
                                          <p className="font-bold text-navy text-xs">{item.name}</p>
                                          <p className="text-[10px] text-muted-foreground">
                                            Qty: {item.quantity}
                                          </p>
                                        </div>
                                      </div>
                                      <p className="text-xs font-bold text-navy">${item.price}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              {}
                              <div className="bg-white border rounded-2xl p-5 space-y-4 text-xs font-medium">
                                <div>
                                  <h4 className="text-xs font-bold text-navy uppercase tracking-wider flex items-center gap-1.5 border-b pb-2 mb-3">
                                    <MapPin className="w-4 h-4 text-primary" /> Shipping Info
                                  </h4>
                                  <p className="font-bold text-navy">
                                    {order.shippingAddress.fullName}
                                  </p>
                                  <p className="text-slate-500 mt-1">
                                    {order.shippingAddress.address}
                                  </p>
                                  <p className="text-slate-500">
                                    {order.shippingAddress.city}, {order.shippingAddress.postalCode}
                                  </p>
                                  <p className="text-slate-500">{order.shippingAddress.country}</p>
                                  <p className="text-slate-500 mt-1">
                                    Phone: {order.shippingAddress.phone}
                                  </p>
                                </div>

                                <div className="border-t pt-3.5 space-y-2">
                                  <div className="flex justify-between text-muted-foreground">
                                    <span>Subtotal:</span>
                                    <span className="font-bold text-navy">
                                      ${order.subtotal?.toFixed(2) || "0.00"}
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-muted-foreground">
                                    <span>Shipping:</span>
                                    <span className="font-bold text-navy">
                                      ${order.shipping?.toFixed(2) || "0.00"}
                                    </span>
                                  </div>
                                  <div className="flex justify-between text-muted-foreground">
                                    <span>Tax (8%):</span>
                                    <span className="font-bold text-navy">
                                      ${order.tax?.toFixed(2) || "0.00"}
                                    </span>
                                  </div>
                                  <div className="flex justify-between border-t pt-2 text-sm font-extrabold text-navy">
                                    <span>Grand Total:</span>
                                    <span className="text-primary">${order.total?.toFixed(2)}</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
                {orders.length === 0 && (
                  <tr>
                    <td
                      colSpan={7}
                      className="text-center py-20 text-muted-foreground font-medium bg-card"
                    >
                      No customer transactions recorded in the database yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
export { Route };
