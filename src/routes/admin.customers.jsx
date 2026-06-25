import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiClient } from "@/lib/api/client";
import {
  Users,
  Star,
  UserCheck,
  UserX,
  Trash2,
  Loader2,
  Search,
  Crown,
  Shield,
} from "lucide-react";

const Route = createFileRoute("/admin/customers")({
  component: AdminCustomers,
});

function AdminCustomers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [toast, setToast] = useState("");

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await apiClient.get("/auth/users");
      setUsers(data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleToggleClientType = async (user) => {
    const newType = user.clientType === "fidele" ? "normal" : "fidele";
    setUpdatingId(user._id);
    try {
      await apiClient.put(`/auth/users/${user._id}/client-type`, { clientType: newType });
      setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, clientType: newType } : u)));
      showToast(
        newType === "fidele"
          ? `${user.name} is now a Fidèle client!`
          : `${user.name} has been set to Normal client.`,
      );
    } catch (err) {
      alert(err.message || "Failed to update client type.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (user) => {
    if (!confirm(`Delete account for "${user.name}"? This cannot be undone.`)) return;
    setDeletingId(user._id);
    try {
      await apiClient.delete(`/auth/users/${user._id}`);
      setUsers((prev) => prev.filter((u) => u._id !== user._id));
      showToast(`User "${user.name}" deleted.`);
    } catch (err) {
      alert(err.message || "Failed to delete user.");
    } finally {
      setDeletingId(null);
    }
  };

  const filtered = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "all" || u.clientType === filterType;
    return matchesSearch && matchesType;
  });

  const fideleCount = users.filter((u) => u.clientType === "fidele").length;
  const normalCount = users.filter((u) => u.clientType !== "fidele").length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div>
        <h1 className="text-2xl font-bold text-navy">Customer Management</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Manage registered customers and assign Fidèle (VIP) loyalty status for special pricing.
        </p>
      </div>

      {}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white border rounded-2xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5 text-indigo-600" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy">{users.length}</p>
            <p className="text-xs text-muted-foreground font-semibold">Total Users</p>
          </div>
        </div>
        <div className="bg-white border rounded-2xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
            <Crown className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy">{fideleCount}</p>
            <p className="text-xs text-muted-foreground font-semibold">Fidèle (VIP)</p>
          </div>
        </div>
        <div className="bg-white border rounded-2xl p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
            <Shield className="w-5 h-5 text-slate-500" />
          </div>
          <div>
            <p className="text-xl font-extrabold text-navy">{normalCount}</p>
            <p className="text-xs text-muted-foreground font-semibold">Normal</p>
          </div>
        </div>
      </div>

      {}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-navy text-white text-sm font-semibold px-5 py-3 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4 duration-200">
          {toast}
        </div>
      )}

      {}
      <div className="bg-white border rounded-3xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between shadow-sm">
        <div className="relative w-full sm:max-w-xs bg-muted/40 rounded-full border px-4 py-2.5 flex items-center">
          <Search className="w-4 h-4 text-muted-foreground mr-2 shrink-0" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="bg-transparent border-0 outline-none w-full text-sm placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex gap-2">
          {["all", "normal", "fidele"].map((t) => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition cursor-pointer capitalize ${
                filterType === t
                  ? "bg-primary text-white border-primary"
                  : "bg-white text-slate-600 hover:bg-slate-50"
              }`}
            >
              {t === "fidele" ? "Fidèle" : t === "normal" ? "Normal" : "All"}
            </button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground font-semibold shrink-0">
          {filtered.length} of {users.length} customers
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
                  <th className="p-4">Customer</th>
                  <th className="p-4">Registered</th>
                  <th className="p-4 text-center">Client Type</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {filtered.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/50">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {u.avatar ? (
                          <img
                            src={u.avatar}
                            alt={u.name}
                            className="w-9 h-9 rounded-full border object-cover shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold text-sm flex items-center justify-center shrink-0">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-navy truncate flex items-center gap-1.5">
                            {u.name}
                            {u.role === "admin" && (
                              <span className="text-[10px] bg-primary/10 text-primary font-bold px-2 py-0.5 rounded-full border border-primary/20">
                                ADMIN
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-slate-500 font-medium text-xs">
                      {new Date(u.createdAt).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="p-4 text-center">
                      {u.clientType === "fidele" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                          Fidèle
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
                          Normal
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-2">
                        {u.role !== "admin" && (
                          <>
                            <button
                              onClick={() => handleToggleClientType(u)}
                              disabled={updatingId === u._id}
                              title={
                                u.clientType === "fidele" ? "Set to Normal" : "Set to Fidèle (VIP)"
                              }
                              className={`flex items-center gap-1.5 px-3 py-2 border rounded-xl text-xs font-bold cursor-pointer transition ${
                                u.clientType === "fidele"
                                  ? "text-slate-600 hover:bg-slate-100 border-slate-200"
                                  : "text-amber-600 hover:bg-amber-50 border-amber-200"
                              }`}
                            >
                              {updatingId === u._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : u.clientType === "fidele" ? (
                                <UserX className="w-3.5 h-3.5" />
                              ) : (
                                <UserCheck className="w-3.5 h-3.5" />
                              )}
                              {u.clientType === "fidele" ? "Revoke" : "Make Fidèle"}
                            </button>
                            <button
                              onClick={() => handleDelete(u)}
                              disabled={deletingId === u._id}
                              title="Delete User"
                              className="p-2 border rounded-xl hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                            >
                              {deletingId === u._id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Trash2 className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </>
                        )}
                        {u.role === "admin" && (
                          <span className="text-xs text-muted-foreground font-medium italic">
                            Protected
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="text-center py-20 text-muted-foreground font-medium">
                      No customers found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {}
      <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 flex gap-4">
        <Crown className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-amber-800 text-sm">What is Fidèle pricing?</h4>
          <p className="text-xs text-amber-700 mt-1 leading-relaxed">
            When you mark a customer as <strong>Fidèle (VIP)</strong>, they will automatically see
            and pay the special <strong>Fidèle Price</strong> set on each product — instead of the
            regular price. This is your loyalty program for your best repeat customers. Set the
            fidèle price on each product in <em>Manage Products</em>.
          </p>
        </div>
      </div>
    </div>
  );
}

export { Route };
