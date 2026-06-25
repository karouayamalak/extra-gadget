import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-store";
import { useEffect } from "react";
import {
  LayoutDashboard,
  ShoppingBag,
  FolderKanban,
  Loader2,
  ShieldCheck,
  Home,
  Truck,
  Tag,
  Users,
} from "lucide-react";
const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [{ title: "Admin Panel — Xtra Gadgets" }],
  }),
  component: AdminLayout,
});
function AdminLayout() {
  const { user, isInitialized } = useAuth();
  const navigate = useNavigate();
  useEffect(() => {
    if (isInitialized) {
      if (!user) {
        navigate({ to: "/login" });
      } else if (user.role !== "admin") {
        navigate({ to: "/" });
      }
    }
  }, [user, isInitialized, navigate]);
  if (!isInitialized || !user || user.role !== "admin") {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-32 bg-slate-50">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
        <p className="mt-4 text-sm text-muted-foreground font-medium">Verifying admin access...</p>
      </div>
    );
  }
  const menuItems = [
    { label: "Overview", to: "/admin", icon: LayoutDashboard },
    { label: "Manage Products", to: "/admin/products", icon: FolderKanban },
    { label: "Manage Orders", to: "/admin/orders", icon: ShoppingBag },
    { label: "Shipping Settings", to: "/admin/shipping", icon: Truck },
    { label: "Categories", to: "/admin/categories", icon: Tag },
    { label: "Customers", to: "/admin/customers", icon: Users },
  ];
  return (
    <div className="flex-1 flex bg-slate-50 text-slate-900 min-h-[calc(100vh-80px)]">
      {}
      <aside className="w-64 border-r bg-white shrink-0 hidden md:block">
        <div className="p-6 border-b flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-primary" />
          <span className="font-extrabold text-navy text-sm uppercase tracking-wider">
            Owner Dashboard
          </span>
        </div>
        <nav className="p-4 space-y-1">
          {menuItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: "bg-primary/10 text-primary font-semibold" }}
              activeOptions={{ exact: item.to === "/admin" }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-slate-100 transition-colors"
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </Link>
          ))}
          <Link
            to="/"
            className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium hover:bg-slate-100 text-slate-600 transition-colors mt-8"
          >
            <Home className="w-4 h-4" />
            Back to Store
          </Link>
        </nav>
      </aside>

      {}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b px-6 py-4 flex items-center justify-between md:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-primary" />
            <span className="font-extrabold text-navy text-sm uppercase tracking-wider">Admin</span>
          </div>
          <div className="flex gap-4 text-xs font-semibold">
            {menuItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeProps={{ className: "text-primary font-bold" }}
                activeOptions={{ exact: item.to === "/admin" }}
                className="hover:text-primary transition"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </header>

        {}
        <main className="p-6 sm:p-8 flex-1 min-w-0">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
export { Route };
